var VP=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};function R_(t){return t&&t.__esModule&&Object.prototype.hasOwnProperty.call(t,"default")?t.default:t}var Lc={exports:{}},Ls={},Fc={exports:{}},te={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Xm;function Aw(){if(Xm)return te;Xm=1;var t=Symbol.for("react.element"),e=Symbol.for("react.portal"),n=Symbol.for("react.fragment"),s=Symbol.for("react.strict_mode"),a=Symbol.for("react.profiler"),l=Symbol.for("react.provider"),c=Symbol.for("react.context"),f=Symbol.for("react.forward_ref"),p=Symbol.for("react.suspense"),g=Symbol.for("react.memo"),y=Symbol.for("react.lazy"),v=Symbol.iterator;function w(C){return C===null||typeof C!="object"?null:(C=v&&C[v]||C["@@iterator"],typeof C=="function"?C:null)}var N={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},D=Object.assign,U={};function z(C,A,X){this.props=C,this.context=A,this.refs=U,this.updater=X||N}z.prototype.isReactComponent={},z.prototype.setState=function(C,A){if(typeof C!="object"&&typeof C!="function"&&C!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,C,A,"setState")},z.prototype.forceUpdate=function(C){this.updater.enqueueForceUpdate(this,C,"forceUpdate")};function fe(){}fe.prototype=z.prototype;function de(C,A,X){this.props=C,this.context=A,this.refs=U,this.updater=X||N}var ie=de.prototype=new fe;ie.constructor=de,D(ie,z.prototype),ie.isPureReactComponent=!0;var ee=Array.isArray,Ue=Object.prototype.hasOwnProperty,Re={current:null},ze={key:!0,ref:!0,__self:!0,__source:!0};function He(C,A,X){var re,oe={},ae=null,ye=null;if(A!=null)for(re in A.ref!==void 0&&(ye=A.ref),A.key!==void 0&&(ae=""+A.key),A)Ue.call(A,re)&&!ze.hasOwnProperty(re)&&(oe[re]=A[re]);var pe=arguments.length-2;if(pe===1)oe.children=X;else if(1<pe){for(var Se=Array(pe),St=0;St<pe;St++)Se[St]=arguments[St+2];oe.children=Se}if(C&&C.defaultProps)for(re in pe=C.defaultProps,pe)oe[re]===void 0&&(oe[re]=pe[re]);return{$$typeof:t,type:C,key:ae,ref:ye,props:oe,_owner:Re.current}}function xt(C,A){return{$$typeof:t,type:C.type,key:A,ref:C.ref,props:C.props,_owner:C._owner}}function Ht(C){return typeof C=="object"&&C!==null&&C.$$typeof===t}function Er(C){var A={"=":"=0",":":"=2"};return"$"+C.replace(/[=:]/g,function(X){return A[X]})}var on=/\/+/g;function Ct(C,A){return typeof C=="object"&&C!==null&&C.key!=null?Er(""+C.key):A.toString(36)}function Wt(C,A,X,re,oe){var ae=typeof C;(ae==="undefined"||ae==="boolean")&&(C=null);var ye=!1;if(C===null)ye=!0;else switch(ae){case"string":case"number":ye=!0;break;case"object":switch(C.$$typeof){case t:case e:ye=!0}}if(ye)return ye=C,oe=oe(ye),C=re===""?"."+Ct(ye,0):re,ee(oe)?(X="",C!=null&&(X=C.replace(on,"$&/")+"/"),Wt(oe,A,X,"",function(St){return St})):oe!=null&&(Ht(oe)&&(oe=xt(oe,X+(!oe.key||ye&&ye.key===oe.key?"":(""+oe.key).replace(on,"$&/")+"/")+C)),A.push(oe)),1;if(ye=0,re=re===""?".":re+":",ee(C))for(var pe=0;pe<C.length;pe++){ae=C[pe];var Se=re+Ct(ae,pe);ye+=Wt(ae,A,X,Se,oe)}else if(Se=w(C),typeof Se=="function")for(C=Se.call(C),pe=0;!(ae=C.next()).done;)ae=ae.value,Se=re+Ct(ae,pe++),ye+=Wt(ae,A,X,Se,oe);else if(ae==="object")throw A=String(C),Error("Objects are not valid as a React child (found: "+(A==="[object Object]"?"object with keys {"+Object.keys(C).join(", ")+"}":A)+"). If you meant to render a collection of children, use an array instead.");return ye}function an(C,A,X){if(C==null)return C;var re=[],oe=0;return Wt(C,re,"","",function(ae){return A.call(X,ae,oe++)}),re}function dt(C){if(C._status===-1){var A=C._result;A=A(),A.then(function(X){(C._status===0||C._status===-1)&&(C._status=1,C._result=X)},function(X){(C._status===0||C._status===-1)&&(C._status=2,C._result=X)}),C._status===-1&&(C._status=0,C._result=A)}if(C._status===1)return C._result.default;throw C._result}var xe={current:null},L={transition:null},G={ReactCurrentDispatcher:xe,ReactCurrentBatchConfig:L,ReactCurrentOwner:Re};function V(){throw Error("act(...) is not supported in production builds of React.")}return te.Children={map:an,forEach:function(C,A,X){an(C,function(){A.apply(this,arguments)},X)},count:function(C){var A=0;return an(C,function(){A++}),A},toArray:function(C){return an(C,function(A){return A})||[]},only:function(C){if(!Ht(C))throw Error("React.Children.only expected to receive a single React element child.");return C}},te.Component=z,te.Fragment=n,te.Profiler=a,te.PureComponent=de,te.StrictMode=s,te.Suspense=p,te.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=G,te.act=V,te.cloneElement=function(C,A,X){if(C==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+C+".");var re=D({},C.props),oe=C.key,ae=C.ref,ye=C._owner;if(A!=null){if(A.ref!==void 0&&(ae=A.ref,ye=Re.current),A.key!==void 0&&(oe=""+A.key),C.type&&C.type.defaultProps)var pe=C.type.defaultProps;for(Se in A)Ue.call(A,Se)&&!ze.hasOwnProperty(Se)&&(re[Se]=A[Se]===void 0&&pe!==void 0?pe[Se]:A[Se])}var Se=arguments.length-2;if(Se===1)re.children=X;else if(1<Se){pe=Array(Se);for(var St=0;St<Se;St++)pe[St]=arguments[St+2];re.children=pe}return{$$typeof:t,type:C.type,key:oe,ref:ae,props:re,_owner:ye}},te.createContext=function(C){return C={$$typeof:c,_currentValue:C,_currentValue2:C,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},C.Provider={$$typeof:l,_context:C},C.Consumer=C},te.createElement=He,te.createFactory=function(C){var A=He.bind(null,C);return A.type=C,A},te.createRef=function(){return{current:null}},te.forwardRef=function(C){return{$$typeof:f,render:C}},te.isValidElement=Ht,te.lazy=function(C){return{$$typeof:y,_payload:{_status:-1,_result:C},_init:dt}},te.memo=function(C,A){return{$$typeof:g,type:C,compare:A===void 0?null:A}},te.startTransition=function(C){var A=L.transition;L.transition={};try{C()}finally{L.transition=A}},te.unstable_act=V,te.useCallback=function(C,A){return xe.current.useCallback(C,A)},te.useContext=function(C){return xe.current.useContext(C)},te.useDebugValue=function(){},te.useDeferredValue=function(C){return xe.current.useDeferredValue(C)},te.useEffect=function(C,A){return xe.current.useEffect(C,A)},te.useId=function(){return xe.current.useId()},te.useImperativeHandle=function(C,A,X){return xe.current.useImperativeHandle(C,A,X)},te.useInsertionEffect=function(C,A){return xe.current.useInsertionEffect(C,A)},te.useLayoutEffect=function(C,A){return xe.current.useLayoutEffect(C,A)},te.useMemo=function(C,A){return xe.current.useMemo(C,A)},te.useReducer=function(C,A,X){return xe.current.useReducer(C,A,X)},te.useRef=function(C){return xe.current.useRef(C)},te.useState=function(C){return xe.current.useState(C)},te.useSyncExternalStore=function(C,A,X){return xe.current.useSyncExternalStore(C,A,X)},te.useTransition=function(){return xe.current.useTransition()},te.version="18.3.1",te}var Jm;function Bd(){return Jm||(Jm=1,Fc.exports=Aw()),Fc.exports}/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Zm;function xw(){if(Zm)return Ls;Zm=1;var t=Bd(),e=Symbol.for("react.element"),n=Symbol.for("react.fragment"),s=Object.prototype.hasOwnProperty,a=t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,l={key:!0,ref:!0,__self:!0,__source:!0};function c(f,p,g){var y,v={},w=null,N=null;g!==void 0&&(w=""+g),p.key!==void 0&&(w=""+p.key),p.ref!==void 0&&(N=p.ref);for(y in p)s.call(p,y)&&!l.hasOwnProperty(y)&&(v[y]=p[y]);if(f&&f.defaultProps)for(y in p=f.defaultProps,p)v[y]===void 0&&(v[y]=p[y]);return{$$typeof:e,type:f,key:w,ref:N,props:v,_owner:a.current}}return Ls.Fragment=n,Ls.jsx=c,Ls.jsxs=c,Ls}var eg;function Ow(){return eg||(eg=1,Lc.exports=xw()),Lc.exports}var jP=Ow(),xi=Bd();const HP=R_(xi);var Ma={},Uc={exports:{}},_t={},zc={exports:{}},Bc={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var tg;function Mw(){return tg||(tg=1,(function(t){function e(L,G){var V=L.length;L.push(G);e:for(;0<V;){var C=V-1>>>1,A=L[C];if(0<a(A,G))L[C]=G,L[V]=A,V=C;else break e}}function n(L){return L.length===0?null:L[0]}function s(L){if(L.length===0)return null;var G=L[0],V=L.pop();if(V!==G){L[0]=V;e:for(var C=0,A=L.length,X=A>>>1;C<X;){var re=2*(C+1)-1,oe=L[re],ae=re+1,ye=L[ae];if(0>a(oe,V))ae<A&&0>a(ye,oe)?(L[C]=ye,L[ae]=V,C=ae):(L[C]=oe,L[re]=V,C=re);else if(ae<A&&0>a(ye,V))L[C]=ye,L[ae]=V,C=ae;else break e}}return G}function a(L,G){var V=L.sortIndex-G.sortIndex;return V!==0?V:L.id-G.id}if(typeof performance=="object"&&typeof performance.now=="function"){var l=performance;t.unstable_now=function(){return l.now()}}else{var c=Date,f=c.now();t.unstable_now=function(){return c.now()-f}}var p=[],g=[],y=1,v=null,w=3,N=!1,D=!1,U=!1,z=typeof setTimeout=="function"?setTimeout:null,fe=typeof clearTimeout=="function"?clearTimeout:null,de=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function ie(L){for(var G=n(g);G!==null;){if(G.callback===null)s(g);else if(G.startTime<=L)s(g),G.sortIndex=G.expirationTime,e(p,G);else break;G=n(g)}}function ee(L){if(U=!1,ie(L),!D)if(n(p)!==null)D=!0,dt(Ue);else{var G=n(g);G!==null&&xe(ee,G.startTime-L)}}function Ue(L,G){D=!1,U&&(U=!1,fe(He),He=-1),N=!0;var V=w;try{for(ie(G),v=n(p);v!==null&&(!(v.expirationTime>G)||L&&!Er());){var C=v.callback;if(typeof C=="function"){v.callback=null,w=v.priorityLevel;var A=C(v.expirationTime<=G);G=t.unstable_now(),typeof A=="function"?v.callback=A:v===n(p)&&s(p),ie(G)}else s(p);v=n(p)}if(v!==null)var X=!0;else{var re=n(g);re!==null&&xe(ee,re.startTime-G),X=!1}return X}finally{v=null,w=V,N=!1}}var Re=!1,ze=null,He=-1,xt=5,Ht=-1;function Er(){return!(t.unstable_now()-Ht<xt)}function on(){if(ze!==null){var L=t.unstable_now();Ht=L;var G=!0;try{G=ze(!0,L)}finally{G?Ct():(Re=!1,ze=null)}}else Re=!1}var Ct;if(typeof de=="function")Ct=function(){de(on)};else if(typeof MessageChannel<"u"){var Wt=new MessageChannel,an=Wt.port2;Wt.port1.onmessage=on,Ct=function(){an.postMessage(null)}}else Ct=function(){z(on,0)};function dt(L){ze=L,Re||(Re=!0,Ct())}function xe(L,G){He=z(function(){L(t.unstable_now())},G)}t.unstable_IdlePriority=5,t.unstable_ImmediatePriority=1,t.unstable_LowPriority=4,t.unstable_NormalPriority=3,t.unstable_Profiling=null,t.unstable_UserBlockingPriority=2,t.unstable_cancelCallback=function(L){L.callback=null},t.unstable_continueExecution=function(){D||N||(D=!0,dt(Ue))},t.unstable_forceFrameRate=function(L){0>L||125<L?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):xt=0<L?Math.floor(1e3/L):5},t.unstable_getCurrentPriorityLevel=function(){return w},t.unstable_getFirstCallbackNode=function(){return n(p)},t.unstable_next=function(L){switch(w){case 1:case 2:case 3:var G=3;break;default:G=w}var V=w;w=G;try{return L()}finally{w=V}},t.unstable_pauseExecution=function(){},t.unstable_requestPaint=function(){},t.unstable_runWithPriority=function(L,G){switch(L){case 1:case 2:case 3:case 4:case 5:break;default:L=3}var V=w;w=L;try{return G()}finally{w=V}},t.unstable_scheduleCallback=function(L,G,V){var C=t.unstable_now();switch(typeof V=="object"&&V!==null?(V=V.delay,V=typeof V=="number"&&0<V?C+V:C):V=C,L){case 1:var A=-1;break;case 2:A=250;break;case 5:A=1073741823;break;case 4:A=1e4;break;default:A=5e3}return A=V+A,L={id:y++,callback:G,priorityLevel:L,startTime:V,expirationTime:A,sortIndex:-1},V>C?(L.sortIndex=V,e(g,L),n(p)===null&&L===n(g)&&(U?(fe(He),He=-1):U=!0,xe(ee,V-C))):(L.sortIndex=A,e(p,L),D||N||(D=!0,dt(Ue))),L},t.unstable_shouldYield=Er,t.unstable_wrapCallback=function(L){var G=w;return function(){var V=w;w=G;try{return L.apply(this,arguments)}finally{w=V}}}})(Bc)),Bc}var ng;function bw(){return ng||(ng=1,zc.exports=Mw()),zc.exports}/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var rg;function Dw(){if(rg)return _t;rg=1;var t=Bd(),e=bw();function n(r){for(var i="https://reactjs.org/docs/error-decoder.html?invariant="+r,o=1;o<arguments.length;o++)i+="&args[]="+encodeURIComponent(arguments[o]);return"Minified React error #"+r+"; visit "+i+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var s=new Set,a={};function l(r,i){c(r,i),c(r+"Capture",i)}function c(r,i){for(a[r]=i,r=0;r<i.length;r++)s.add(i[r])}var f=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),p=Object.prototype.hasOwnProperty,g=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,y={},v={};function w(r){return p.call(v,r)?!0:p.call(y,r)?!1:g.test(r)?v[r]=!0:(y[r]=!0,!1)}function N(r,i,o,u){if(o!==null&&o.type===0)return!1;switch(typeof i){case"function":case"symbol":return!0;case"boolean":return u?!1:o!==null?!o.acceptsBooleans:(r=r.toLowerCase().slice(0,5),r!=="data-"&&r!=="aria-");default:return!1}}function D(r,i,o,u){if(i===null||typeof i>"u"||N(r,i,o,u))return!0;if(u)return!1;if(o!==null)switch(o.type){case 3:return!i;case 4:return i===!1;case 5:return isNaN(i);case 6:return isNaN(i)||1>i}return!1}function U(r,i,o,u,d,h,m){this.acceptsBooleans=i===2||i===3||i===4,this.attributeName=u,this.attributeNamespace=d,this.mustUseProperty=o,this.propertyName=r,this.type=i,this.sanitizeURL=h,this.removeEmptyString=m}var z={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(r){z[r]=new U(r,0,!1,r,null,!1,!1)}),[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(r){var i=r[0];z[i]=new U(i,1,!1,r[1],null,!1,!1)}),["contentEditable","draggable","spellCheck","value"].forEach(function(r){z[r]=new U(r,2,!1,r.toLowerCase(),null,!1,!1)}),["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(r){z[r]=new U(r,2,!1,r,null,!1,!1)}),"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(r){z[r]=new U(r,3,!1,r.toLowerCase(),null,!1,!1)}),["checked","multiple","muted","selected"].forEach(function(r){z[r]=new U(r,3,!0,r,null,!1,!1)}),["capture","download"].forEach(function(r){z[r]=new U(r,4,!1,r,null,!1,!1)}),["cols","rows","size","span"].forEach(function(r){z[r]=new U(r,6,!1,r,null,!1,!1)}),["rowSpan","start"].forEach(function(r){z[r]=new U(r,5,!1,r.toLowerCase(),null,!1,!1)});var fe=/[\-:]([a-z])/g;function de(r){return r[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(r){var i=r.replace(fe,de);z[i]=new U(i,1,!1,r,null,!1,!1)}),"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(r){var i=r.replace(fe,de);z[i]=new U(i,1,!1,r,"http://www.w3.org/1999/xlink",!1,!1)}),["xml:base","xml:lang","xml:space"].forEach(function(r){var i=r.replace(fe,de);z[i]=new U(i,1,!1,r,"http://www.w3.org/XML/1998/namespace",!1,!1)}),["tabIndex","crossOrigin"].forEach(function(r){z[r]=new U(r,1,!1,r.toLowerCase(),null,!1,!1)}),z.xlinkHref=new U("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1),["src","href","action","formAction"].forEach(function(r){z[r]=new U(r,1,!1,r.toLowerCase(),null,!0,!0)});function ie(r,i,o,u){var d=z.hasOwnProperty(i)?z[i]:null;(d!==null?d.type!==0:u||!(2<i.length)||i[0]!=="o"&&i[0]!=="O"||i[1]!=="n"&&i[1]!=="N")&&(D(i,o,d,u)&&(o=null),u||d===null?w(i)&&(o===null?r.removeAttribute(i):r.setAttribute(i,""+o)):d.mustUseProperty?r[d.propertyName]=o===null?d.type===3?!1:"":o:(i=d.attributeName,u=d.attributeNamespace,o===null?r.removeAttribute(i):(d=d.type,o=d===3||d===4&&o===!0?"":""+o,u?r.setAttributeNS(u,i,o):r.setAttribute(i,o))))}var ee=t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,Ue=Symbol.for("react.element"),Re=Symbol.for("react.portal"),ze=Symbol.for("react.fragment"),He=Symbol.for("react.strict_mode"),xt=Symbol.for("react.profiler"),Ht=Symbol.for("react.provider"),Er=Symbol.for("react.context"),on=Symbol.for("react.forward_ref"),Ct=Symbol.for("react.suspense"),Wt=Symbol.for("react.suspense_list"),an=Symbol.for("react.memo"),dt=Symbol.for("react.lazy"),xe=Symbol.for("react.offscreen"),L=Symbol.iterator;function G(r){return r===null||typeof r!="object"?null:(r=L&&r[L]||r["@@iterator"],typeof r=="function"?r:null)}var V=Object.assign,C;function A(r){if(C===void 0)try{throw Error()}catch(o){var i=o.stack.trim().match(/\n( *(at )?)/);C=i&&i[1]||""}return`
`+C+r}var X=!1;function re(r,i){if(!r||X)return"";X=!0;var o=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(i)if(i=function(){throw Error()},Object.defineProperty(i.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(i,[])}catch(T){var u=T}Reflect.construct(r,[],i)}else{try{i.call()}catch(T){u=T}r.call(i.prototype)}else{try{throw Error()}catch(T){u=T}r()}}catch(T){if(T&&u&&typeof T.stack=="string"){for(var d=T.stack.split(`
`),h=u.stack.split(`
`),m=d.length-1,_=h.length-1;1<=m&&0<=_&&d[m]!==h[_];)_--;for(;1<=m&&0<=_;m--,_--)if(d[m]!==h[_]){if(m!==1||_!==1)do if(m--,_--,0>_||d[m]!==h[_]){var k=`
`+d[m].replace(" at new "," at ");return r.displayName&&k.includes("<anonymous>")&&(k=k.replace("<anonymous>",r.displayName)),k}while(1<=m&&0<=_);break}}}finally{X=!1,Error.prepareStackTrace=o}return(r=r?r.displayName||r.name:"")?A(r):""}function oe(r){switch(r.tag){case 5:return A(r.type);case 16:return A("Lazy");case 13:return A("Suspense");case 19:return A("SuspenseList");case 0:case 2:case 15:return r=re(r.type,!1),r;case 11:return r=re(r.type.render,!1),r;case 1:return r=re(r.type,!0),r;default:return""}}function ae(r){if(r==null)return null;if(typeof r=="function")return r.displayName||r.name||null;if(typeof r=="string")return r;switch(r){case ze:return"Fragment";case Re:return"Portal";case xt:return"Profiler";case He:return"StrictMode";case Ct:return"Suspense";case Wt:return"SuspenseList"}if(typeof r=="object")switch(r.$$typeof){case Er:return(r.displayName||"Context")+".Consumer";case Ht:return(r._context.displayName||"Context")+".Provider";case on:var i=r.render;return r=r.displayName,r||(r=i.displayName||i.name||"",r=r!==""?"ForwardRef("+r+")":"ForwardRef"),r;case an:return i=r.displayName||null,i!==null?i:ae(r.type)||"Memo";case dt:i=r._payload,r=r._init;try{return ae(r(i))}catch{}}return null}function ye(r){var i=r.type;switch(r.tag){case 24:return"Cache";case 9:return(i.displayName||"Context")+".Consumer";case 10:return(i._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return r=i.render,r=r.displayName||r.name||"",i.displayName||(r!==""?"ForwardRef("+r+")":"ForwardRef");case 7:return"Fragment";case 5:return i;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return ae(i);case 8:return i===He?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof i=="function")return i.displayName||i.name||null;if(typeof i=="string")return i}return null}function pe(r){switch(typeof r){case"boolean":case"number":case"string":case"undefined":return r;case"object":return r;default:return""}}function Se(r){var i=r.type;return(r=r.nodeName)&&r.toLowerCase()==="input"&&(i==="checkbox"||i==="radio")}function St(r){var i=Se(r)?"checked":"value",o=Object.getOwnPropertyDescriptor(r.constructor.prototype,i),u=""+r[i];if(!r.hasOwnProperty(i)&&typeof o<"u"&&typeof o.get=="function"&&typeof o.set=="function"){var d=o.get,h=o.set;return Object.defineProperty(r,i,{configurable:!0,get:function(){return d.call(this)},set:function(m){u=""+m,h.call(this,m)}}),Object.defineProperty(r,i,{enumerable:o.enumerable}),{getValue:function(){return u},setValue:function(m){u=""+m},stopTracking:function(){r._valueTracker=null,delete r[i]}}}}function Co(r){r._valueTracker||(r._valueTracker=St(r))}function nf(r){if(!r)return!1;var i=r._valueTracker;if(!i)return!0;var o=i.getValue(),u="";return r&&(u=Se(r)?r.checked?"true":"false":r.value),r=u,r!==o?(i.setValue(r),!0):!1}function So(r){if(r=r||(typeof document<"u"?document:void 0),typeof r>"u")return null;try{return r.activeElement||r.body}catch{return r.body}}function Hl(r,i){var o=i.checked;return V({},i,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:o??r._wrapperState.initialChecked})}function rf(r,i){var o=i.defaultValue==null?"":i.defaultValue,u=i.checked!=null?i.checked:i.defaultChecked;o=pe(i.value!=null?i.value:o),r._wrapperState={initialChecked:u,initialValue:o,controlled:i.type==="checkbox"||i.type==="radio"?i.checked!=null:i.value!=null}}function sf(r,i){i=i.checked,i!=null&&ie(r,"checked",i,!1)}function Wl(r,i){sf(r,i);var o=pe(i.value),u=i.type;if(o!=null)u==="number"?(o===0&&r.value===""||r.value!=o)&&(r.value=""+o):r.value!==""+o&&(r.value=""+o);else if(u==="submit"||u==="reset"){r.removeAttribute("value");return}i.hasOwnProperty("value")?$l(r,i.type,o):i.hasOwnProperty("defaultValue")&&$l(r,i.type,pe(i.defaultValue)),i.checked==null&&i.defaultChecked!=null&&(r.defaultChecked=!!i.defaultChecked)}function of(r,i,o){if(i.hasOwnProperty("value")||i.hasOwnProperty("defaultValue")){var u=i.type;if(!(u!=="submit"&&u!=="reset"||i.value!==void 0&&i.value!==null))return;i=""+r._wrapperState.initialValue,o||i===r.value||(r.value=i),r.defaultValue=i}o=r.name,o!==""&&(r.name=""),r.defaultChecked=!!r._wrapperState.initialChecked,o!==""&&(r.name=o)}function $l(r,i,o){(i!=="number"||So(r.ownerDocument)!==r)&&(o==null?r.defaultValue=""+r._wrapperState.initialValue:r.defaultValue!==""+o&&(r.defaultValue=""+o))}var Xi=Array.isArray;function si(r,i,o,u){if(r=r.options,i){i={};for(var d=0;d<o.length;d++)i["$"+o[d]]=!0;for(o=0;o<r.length;o++)d=i.hasOwnProperty("$"+r[o].value),r[o].selected!==d&&(r[o].selected=d),d&&u&&(r[o].defaultSelected=!0)}else{for(o=""+pe(o),i=null,d=0;d<r.length;d++){if(r[d].value===o){r[d].selected=!0,u&&(r[d].defaultSelected=!0);return}i!==null||r[d].disabled||(i=r[d])}i!==null&&(i.selected=!0)}}function ql(r,i){if(i.dangerouslySetInnerHTML!=null)throw Error(n(91));return V({},i,{value:void 0,defaultValue:void 0,children:""+r._wrapperState.initialValue})}function af(r,i){var o=i.value;if(o==null){if(o=i.children,i=i.defaultValue,o!=null){if(i!=null)throw Error(n(92));if(Xi(o)){if(1<o.length)throw Error(n(93));o=o[0]}i=o}i==null&&(i=""),o=i}r._wrapperState={initialValue:pe(o)}}function lf(r,i){var o=pe(i.value),u=pe(i.defaultValue);o!=null&&(o=""+o,o!==r.value&&(r.value=o),i.defaultValue==null&&r.defaultValue!==o&&(r.defaultValue=o)),u!=null&&(r.defaultValue=""+u)}function uf(r){var i=r.textContent;i===r._wrapperState.initialValue&&i!==""&&i!==null&&(r.value=i)}function cf(r){switch(r){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function Kl(r,i){return r==null||r==="http://www.w3.org/1999/xhtml"?cf(i):r==="http://www.w3.org/2000/svg"&&i==="foreignObject"?"http://www.w3.org/1999/xhtml":r}var Io,df=(function(r){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(i,o,u,d){MSApp.execUnsafeLocalFunction(function(){return r(i,o,u,d)})}:r})(function(r,i){if(r.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in r)r.innerHTML=i;else{for(Io=Io||document.createElement("div"),Io.innerHTML="<svg>"+i.valueOf().toString()+"</svg>",i=Io.firstChild;r.firstChild;)r.removeChild(r.firstChild);for(;i.firstChild;)r.appendChild(i.firstChild)}});function Ji(r,i){if(i){var o=r.firstChild;if(o&&o===r.lastChild&&o.nodeType===3){o.nodeValue=i;return}}r.textContent=i}var Zi={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},b1=["Webkit","ms","Moz","O"];Object.keys(Zi).forEach(function(r){b1.forEach(function(i){i=i+r.charAt(0).toUpperCase()+r.substring(1),Zi[i]=Zi[r]})});function hf(r,i,o){return i==null||typeof i=="boolean"||i===""?"":o||typeof i!="number"||i===0||Zi.hasOwnProperty(r)&&Zi[r]?(""+i).trim():i+"px"}function ff(r,i){r=r.style;for(var o in i)if(i.hasOwnProperty(o)){var u=o.indexOf("--")===0,d=hf(o,i[o],u);o==="float"&&(o="cssFloat"),u?r.setProperty(o,d):r[o]=d}}var D1=V({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function Gl(r,i){if(i){if(D1[r]&&(i.children!=null||i.dangerouslySetInnerHTML!=null))throw Error(n(137,r));if(i.dangerouslySetInnerHTML!=null){if(i.children!=null)throw Error(n(60));if(typeof i.dangerouslySetInnerHTML!="object"||!("__html"in i.dangerouslySetInnerHTML))throw Error(n(61))}if(i.style!=null&&typeof i.style!="object")throw Error(n(62))}}function Ql(r,i){if(r.indexOf("-")===-1)return typeof i.is=="string";switch(r){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Yl=null;function Xl(r){return r=r.target||r.srcElement||window,r.correspondingUseElement&&(r=r.correspondingUseElement),r.nodeType===3?r.parentNode:r}var Jl=null,oi=null,ai=null;function pf(r){if(r=ks(r)){if(typeof Jl!="function")throw Error(n(280));var i=r.stateNode;i&&(i=Go(i),Jl(r.stateNode,r.type,i))}}function mf(r){oi?ai?ai.push(r):ai=[r]:oi=r}function gf(){if(oi){var r=oi,i=ai;if(ai=oi=null,pf(r),i)for(r=0;r<i.length;r++)pf(i[r])}}function _f(r,i){return r(i)}function yf(){}var Zl=!1;function vf(r,i,o){if(Zl)return r(i,o);Zl=!0;try{return _f(r,i,o)}finally{Zl=!1,(oi!==null||ai!==null)&&(yf(),gf())}}function es(r,i){var o=r.stateNode;if(o===null)return null;var u=Go(o);if(u===null)return null;o=u[i];e:switch(i){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(u=!u.disabled)||(r=r.type,u=!(r==="button"||r==="input"||r==="select"||r==="textarea")),r=!u;break e;default:r=!1}if(r)return null;if(o&&typeof o!="function")throw Error(n(231,i,typeof o));return o}var eu=!1;if(f)try{var ts={};Object.defineProperty(ts,"passive",{get:function(){eu=!0}}),window.addEventListener("test",ts,ts),window.removeEventListener("test",ts,ts)}catch{eu=!1}function L1(r,i,o,u,d,h,m,_,k){var T=Array.prototype.slice.call(arguments,3);try{i.apply(o,T)}catch(x){this.onError(x)}}var ns=!1,To=null,Ro=!1,tu=null,F1={onError:function(r){ns=!0,To=r}};function U1(r,i,o,u,d,h,m,_,k){ns=!1,To=null,L1.apply(F1,arguments)}function z1(r,i,o,u,d,h,m,_,k){if(U1.apply(this,arguments),ns){if(ns){var T=To;ns=!1,To=null}else throw Error(n(198));Ro||(Ro=!0,tu=T)}}function Cr(r){var i=r,o=r;if(r.alternate)for(;i.return;)i=i.return;else{r=i;do i=r,(i.flags&4098)!==0&&(o=i.return),r=i.return;while(r)}return i.tag===3?o:null}function wf(r){if(r.tag===13){var i=r.memoizedState;if(i===null&&(r=r.alternate,r!==null&&(i=r.memoizedState)),i!==null)return i.dehydrated}return null}function kf(r){if(Cr(r)!==r)throw Error(n(188))}function B1(r){var i=r.alternate;if(!i){if(i=Cr(r),i===null)throw Error(n(188));return i!==r?null:r}for(var o=r,u=i;;){var d=o.return;if(d===null)break;var h=d.alternate;if(h===null){if(u=d.return,u!==null){o=u;continue}break}if(d.child===h.child){for(h=d.child;h;){if(h===o)return kf(d),r;if(h===u)return kf(d),i;h=h.sibling}throw Error(n(188))}if(o.return!==u.return)o=d,u=h;else{for(var m=!1,_=d.child;_;){if(_===o){m=!0,o=d,u=h;break}if(_===u){m=!0,u=d,o=h;break}_=_.sibling}if(!m){for(_=h.child;_;){if(_===o){m=!0,o=h,u=d;break}if(_===u){m=!0,u=h,o=d;break}_=_.sibling}if(!m)throw Error(n(189))}}if(o.alternate!==u)throw Error(n(190))}if(o.tag!==3)throw Error(n(188));return o.stateNode.current===o?r:i}function Ef(r){return r=B1(r),r!==null?Cf(r):null}function Cf(r){if(r.tag===5||r.tag===6)return r;for(r=r.child;r!==null;){var i=Cf(r);if(i!==null)return i;r=r.sibling}return null}var Sf=e.unstable_scheduleCallback,If=e.unstable_cancelCallback,V1=e.unstable_shouldYield,j1=e.unstable_requestPaint,De=e.unstable_now,H1=e.unstable_getCurrentPriorityLevel,nu=e.unstable_ImmediatePriority,Tf=e.unstable_UserBlockingPriority,No=e.unstable_NormalPriority,W1=e.unstable_LowPriority,Rf=e.unstable_IdlePriority,Po=null,ln=null;function $1(r){if(ln&&typeof ln.onCommitFiberRoot=="function")try{ln.onCommitFiberRoot(Po,r,void 0,(r.current.flags&128)===128)}catch{}}var $t=Math.clz32?Math.clz32:G1,q1=Math.log,K1=Math.LN2;function G1(r){return r>>>=0,r===0?32:31-(q1(r)/K1|0)|0}var Ao=64,xo=4194304;function rs(r){switch(r&-r){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return r&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return r&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return r}}function Oo(r,i){var o=r.pendingLanes;if(o===0)return 0;var u=0,d=r.suspendedLanes,h=r.pingedLanes,m=o&268435455;if(m!==0){var _=m&~d;_!==0?u=rs(_):(h&=m,h!==0&&(u=rs(h)))}else m=o&~d,m!==0?u=rs(m):h!==0&&(u=rs(h));if(u===0)return 0;if(i!==0&&i!==u&&(i&d)===0&&(d=u&-u,h=i&-i,d>=h||d===16&&(h&4194240)!==0))return i;if((u&4)!==0&&(u|=o&16),i=r.entangledLanes,i!==0)for(r=r.entanglements,i&=u;0<i;)o=31-$t(i),d=1<<o,u|=r[o],i&=~d;return u}function Q1(r,i){switch(r){case 1:case 2:case 4:return i+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return i+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Y1(r,i){for(var o=r.suspendedLanes,u=r.pingedLanes,d=r.expirationTimes,h=r.pendingLanes;0<h;){var m=31-$t(h),_=1<<m,k=d[m];k===-1?((_&o)===0||(_&u)!==0)&&(d[m]=Q1(_,i)):k<=i&&(r.expiredLanes|=_),h&=~_}}function ru(r){return r=r.pendingLanes&-1073741825,r!==0?r:r&1073741824?1073741824:0}function Nf(){var r=Ao;return Ao<<=1,(Ao&4194240)===0&&(Ao=64),r}function iu(r){for(var i=[],o=0;31>o;o++)i.push(r);return i}function is(r,i,o){r.pendingLanes|=i,i!==536870912&&(r.suspendedLanes=0,r.pingedLanes=0),r=r.eventTimes,i=31-$t(i),r[i]=o}function X1(r,i){var o=r.pendingLanes&~i;r.pendingLanes=i,r.suspendedLanes=0,r.pingedLanes=0,r.expiredLanes&=i,r.mutableReadLanes&=i,r.entangledLanes&=i,i=r.entanglements;var u=r.eventTimes;for(r=r.expirationTimes;0<o;){var d=31-$t(o),h=1<<d;i[d]=0,u[d]=-1,r[d]=-1,o&=~h}}function su(r,i){var o=r.entangledLanes|=i;for(r=r.entanglements;o;){var u=31-$t(o),d=1<<u;d&i|r[u]&i&&(r[u]|=i),o&=~d}}var me=0;function Pf(r){return r&=-r,1<r?4<r?(r&268435455)!==0?16:536870912:4:1}var Af,ou,xf,Of,Mf,au=!1,Mo=[],Fn=null,Un=null,zn=null,ss=new Map,os=new Map,Bn=[],J1="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function bf(r,i){switch(r){case"focusin":case"focusout":Fn=null;break;case"dragenter":case"dragleave":Un=null;break;case"mouseover":case"mouseout":zn=null;break;case"pointerover":case"pointerout":ss.delete(i.pointerId);break;case"gotpointercapture":case"lostpointercapture":os.delete(i.pointerId)}}function as(r,i,o,u,d,h){return r===null||r.nativeEvent!==h?(r={blockedOn:i,domEventName:o,eventSystemFlags:u,nativeEvent:h,targetContainers:[d]},i!==null&&(i=ks(i),i!==null&&ou(i)),r):(r.eventSystemFlags|=u,i=r.targetContainers,d!==null&&i.indexOf(d)===-1&&i.push(d),r)}function Z1(r,i,o,u,d){switch(i){case"focusin":return Fn=as(Fn,r,i,o,u,d),!0;case"dragenter":return Un=as(Un,r,i,o,u,d),!0;case"mouseover":return zn=as(zn,r,i,o,u,d),!0;case"pointerover":var h=d.pointerId;return ss.set(h,as(ss.get(h)||null,r,i,o,u,d)),!0;case"gotpointercapture":return h=d.pointerId,os.set(h,as(os.get(h)||null,r,i,o,u,d)),!0}return!1}function Df(r){var i=Sr(r.target);if(i!==null){var o=Cr(i);if(o!==null){if(i=o.tag,i===13){if(i=wf(o),i!==null){r.blockedOn=i,Mf(r.priority,function(){xf(o)});return}}else if(i===3&&o.stateNode.current.memoizedState.isDehydrated){r.blockedOn=o.tag===3?o.stateNode.containerInfo:null;return}}}r.blockedOn=null}function bo(r){if(r.blockedOn!==null)return!1;for(var i=r.targetContainers;0<i.length;){var o=uu(r.domEventName,r.eventSystemFlags,i[0],r.nativeEvent);if(o===null){o=r.nativeEvent;var u=new o.constructor(o.type,o);Yl=u,o.target.dispatchEvent(u),Yl=null}else return i=ks(o),i!==null&&ou(i),r.blockedOn=o,!1;i.shift()}return!0}function Lf(r,i,o){bo(r)&&o.delete(i)}function e0(){au=!1,Fn!==null&&bo(Fn)&&(Fn=null),Un!==null&&bo(Un)&&(Un=null),zn!==null&&bo(zn)&&(zn=null),ss.forEach(Lf),os.forEach(Lf)}function ls(r,i){r.blockedOn===i&&(r.blockedOn=null,au||(au=!0,e.unstable_scheduleCallback(e.unstable_NormalPriority,e0)))}function us(r){function i(d){return ls(d,r)}if(0<Mo.length){ls(Mo[0],r);for(var o=1;o<Mo.length;o++){var u=Mo[o];u.blockedOn===r&&(u.blockedOn=null)}}for(Fn!==null&&ls(Fn,r),Un!==null&&ls(Un,r),zn!==null&&ls(zn,r),ss.forEach(i),os.forEach(i),o=0;o<Bn.length;o++)u=Bn[o],u.blockedOn===r&&(u.blockedOn=null);for(;0<Bn.length&&(o=Bn[0],o.blockedOn===null);)Df(o),o.blockedOn===null&&Bn.shift()}var li=ee.ReactCurrentBatchConfig,Do=!0;function t0(r,i,o,u){var d=me,h=li.transition;li.transition=null;try{me=1,lu(r,i,o,u)}finally{me=d,li.transition=h}}function n0(r,i,o,u){var d=me,h=li.transition;li.transition=null;try{me=4,lu(r,i,o,u)}finally{me=d,li.transition=h}}function lu(r,i,o,u){if(Do){var d=uu(r,i,o,u);if(d===null)Tu(r,i,u,Lo,o),bf(r,u);else if(Z1(d,r,i,o,u))u.stopPropagation();else if(bf(r,u),i&4&&-1<J1.indexOf(r)){for(;d!==null;){var h=ks(d);if(h!==null&&Af(h),h=uu(r,i,o,u),h===null&&Tu(r,i,u,Lo,o),h===d)break;d=h}d!==null&&u.stopPropagation()}else Tu(r,i,u,null,o)}}var Lo=null;function uu(r,i,o,u){if(Lo=null,r=Xl(u),r=Sr(r),r!==null)if(i=Cr(r),i===null)r=null;else if(o=i.tag,o===13){if(r=wf(i),r!==null)return r;r=null}else if(o===3){if(i.stateNode.current.memoizedState.isDehydrated)return i.tag===3?i.stateNode.containerInfo:null;r=null}else i!==r&&(r=null);return Lo=r,null}function Ff(r){switch(r){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(H1()){case nu:return 1;case Tf:return 4;case No:case W1:return 16;case Rf:return 536870912;default:return 16}default:return 16}}var Vn=null,cu=null,Fo=null;function Uf(){if(Fo)return Fo;var r,i=cu,o=i.length,u,d="value"in Vn?Vn.value:Vn.textContent,h=d.length;for(r=0;r<o&&i[r]===d[r];r++);var m=o-r;for(u=1;u<=m&&i[o-u]===d[h-u];u++);return Fo=d.slice(r,1<u?1-u:void 0)}function Uo(r){var i=r.keyCode;return"charCode"in r?(r=r.charCode,r===0&&i===13&&(r=13)):r=i,r===10&&(r=13),32<=r||r===13?r:0}function zo(){return!0}function zf(){return!1}function It(r){function i(o,u,d,h,m){this._reactName=o,this._targetInst=d,this.type=u,this.nativeEvent=h,this.target=m,this.currentTarget=null;for(var _ in r)r.hasOwnProperty(_)&&(o=r[_],this[_]=o?o(h):h[_]);return this.isDefaultPrevented=(h.defaultPrevented!=null?h.defaultPrevented:h.returnValue===!1)?zo:zf,this.isPropagationStopped=zf,this}return V(i.prototype,{preventDefault:function(){this.defaultPrevented=!0;var o=this.nativeEvent;o&&(o.preventDefault?o.preventDefault():typeof o.returnValue!="unknown"&&(o.returnValue=!1),this.isDefaultPrevented=zo)},stopPropagation:function(){var o=this.nativeEvent;o&&(o.stopPropagation?o.stopPropagation():typeof o.cancelBubble!="unknown"&&(o.cancelBubble=!0),this.isPropagationStopped=zo)},persist:function(){},isPersistent:zo}),i}var ui={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(r){return r.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},du=It(ui),cs=V({},ui,{view:0,detail:0}),r0=It(cs),hu,fu,ds,Bo=V({},cs,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:mu,button:0,buttons:0,relatedTarget:function(r){return r.relatedTarget===void 0?r.fromElement===r.srcElement?r.toElement:r.fromElement:r.relatedTarget},movementX:function(r){return"movementX"in r?r.movementX:(r!==ds&&(ds&&r.type==="mousemove"?(hu=r.screenX-ds.screenX,fu=r.screenY-ds.screenY):fu=hu=0,ds=r),hu)},movementY:function(r){return"movementY"in r?r.movementY:fu}}),Bf=It(Bo),i0=V({},Bo,{dataTransfer:0}),s0=It(i0),o0=V({},cs,{relatedTarget:0}),pu=It(o0),a0=V({},ui,{animationName:0,elapsedTime:0,pseudoElement:0}),l0=It(a0),u0=V({},ui,{clipboardData:function(r){return"clipboardData"in r?r.clipboardData:window.clipboardData}}),c0=It(u0),d0=V({},ui,{data:0}),Vf=It(d0),h0={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},f0={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},p0={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function m0(r){var i=this.nativeEvent;return i.getModifierState?i.getModifierState(r):(r=p0[r])?!!i[r]:!1}function mu(){return m0}var g0=V({},cs,{key:function(r){if(r.key){var i=h0[r.key]||r.key;if(i!=="Unidentified")return i}return r.type==="keypress"?(r=Uo(r),r===13?"Enter":String.fromCharCode(r)):r.type==="keydown"||r.type==="keyup"?f0[r.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:mu,charCode:function(r){return r.type==="keypress"?Uo(r):0},keyCode:function(r){return r.type==="keydown"||r.type==="keyup"?r.keyCode:0},which:function(r){return r.type==="keypress"?Uo(r):r.type==="keydown"||r.type==="keyup"?r.keyCode:0}}),_0=It(g0),y0=V({},Bo,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),jf=It(y0),v0=V({},cs,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:mu}),w0=It(v0),k0=V({},ui,{propertyName:0,elapsedTime:0,pseudoElement:0}),E0=It(k0),C0=V({},Bo,{deltaX:function(r){return"deltaX"in r?r.deltaX:"wheelDeltaX"in r?-r.wheelDeltaX:0},deltaY:function(r){return"deltaY"in r?r.deltaY:"wheelDeltaY"in r?-r.wheelDeltaY:"wheelDelta"in r?-r.wheelDelta:0},deltaZ:0,deltaMode:0}),S0=It(C0),I0=[9,13,27,32],gu=f&&"CompositionEvent"in window,hs=null;f&&"documentMode"in document&&(hs=document.documentMode);var T0=f&&"TextEvent"in window&&!hs,Hf=f&&(!gu||hs&&8<hs&&11>=hs),Wf=" ",$f=!1;function qf(r,i){switch(r){case"keyup":return I0.indexOf(i.keyCode)!==-1;case"keydown":return i.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Kf(r){return r=r.detail,typeof r=="object"&&"data"in r?r.data:null}var ci=!1;function R0(r,i){switch(r){case"compositionend":return Kf(i);case"keypress":return i.which!==32?null:($f=!0,Wf);case"textInput":return r=i.data,r===Wf&&$f?null:r;default:return null}}function N0(r,i){if(ci)return r==="compositionend"||!gu&&qf(r,i)?(r=Uf(),Fo=cu=Vn=null,ci=!1,r):null;switch(r){case"paste":return null;case"keypress":if(!(i.ctrlKey||i.altKey||i.metaKey)||i.ctrlKey&&i.altKey){if(i.char&&1<i.char.length)return i.char;if(i.which)return String.fromCharCode(i.which)}return null;case"compositionend":return Hf&&i.locale!=="ko"?null:i.data;default:return null}}var P0={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Gf(r){var i=r&&r.nodeName&&r.nodeName.toLowerCase();return i==="input"?!!P0[r.type]:i==="textarea"}function Qf(r,i,o,u){mf(u),i=$o(i,"onChange"),0<i.length&&(o=new du("onChange","change",null,o,u),r.push({event:o,listeners:i}))}var fs=null,ps=null;function A0(r){fp(r,0)}function Vo(r){var i=mi(r);if(nf(i))return r}function x0(r,i){if(r==="change")return i}var Yf=!1;if(f){var _u;if(f){var yu="oninput"in document;if(!yu){var Xf=document.createElement("div");Xf.setAttribute("oninput","return;"),yu=typeof Xf.oninput=="function"}_u=yu}else _u=!1;Yf=_u&&(!document.documentMode||9<document.documentMode)}function Jf(){fs&&(fs.detachEvent("onpropertychange",Zf),ps=fs=null)}function Zf(r){if(r.propertyName==="value"&&Vo(ps)){var i=[];Qf(i,ps,r,Xl(r)),vf(A0,i)}}function O0(r,i,o){r==="focusin"?(Jf(),fs=i,ps=o,fs.attachEvent("onpropertychange",Zf)):r==="focusout"&&Jf()}function M0(r){if(r==="selectionchange"||r==="keyup"||r==="keydown")return Vo(ps)}function b0(r,i){if(r==="click")return Vo(i)}function D0(r,i){if(r==="input"||r==="change")return Vo(i)}function L0(r,i){return r===i&&(r!==0||1/r===1/i)||r!==r&&i!==i}var qt=typeof Object.is=="function"?Object.is:L0;function ms(r,i){if(qt(r,i))return!0;if(typeof r!="object"||r===null||typeof i!="object"||i===null)return!1;var o=Object.keys(r),u=Object.keys(i);if(o.length!==u.length)return!1;for(u=0;u<o.length;u++){var d=o[u];if(!p.call(i,d)||!qt(r[d],i[d]))return!1}return!0}function ep(r){for(;r&&r.firstChild;)r=r.firstChild;return r}function tp(r,i){var o=ep(r);r=0;for(var u;o;){if(o.nodeType===3){if(u=r+o.textContent.length,r<=i&&u>=i)return{node:o,offset:i-r};r=u}e:{for(;o;){if(o.nextSibling){o=o.nextSibling;break e}o=o.parentNode}o=void 0}o=ep(o)}}function np(r,i){return r&&i?r===i?!0:r&&r.nodeType===3?!1:i&&i.nodeType===3?np(r,i.parentNode):"contains"in r?r.contains(i):r.compareDocumentPosition?!!(r.compareDocumentPosition(i)&16):!1:!1}function rp(){for(var r=window,i=So();i instanceof r.HTMLIFrameElement;){try{var o=typeof i.contentWindow.location.href=="string"}catch{o=!1}if(o)r=i.contentWindow;else break;i=So(r.document)}return i}function vu(r){var i=r&&r.nodeName&&r.nodeName.toLowerCase();return i&&(i==="input"&&(r.type==="text"||r.type==="search"||r.type==="tel"||r.type==="url"||r.type==="password")||i==="textarea"||r.contentEditable==="true")}function F0(r){var i=rp(),o=r.focusedElem,u=r.selectionRange;if(i!==o&&o&&o.ownerDocument&&np(o.ownerDocument.documentElement,o)){if(u!==null&&vu(o)){if(i=u.start,r=u.end,r===void 0&&(r=i),"selectionStart"in o)o.selectionStart=i,o.selectionEnd=Math.min(r,o.value.length);else if(r=(i=o.ownerDocument||document)&&i.defaultView||window,r.getSelection){r=r.getSelection();var d=o.textContent.length,h=Math.min(u.start,d);u=u.end===void 0?h:Math.min(u.end,d),!r.extend&&h>u&&(d=u,u=h,h=d),d=tp(o,h);var m=tp(o,u);d&&m&&(r.rangeCount!==1||r.anchorNode!==d.node||r.anchorOffset!==d.offset||r.focusNode!==m.node||r.focusOffset!==m.offset)&&(i=i.createRange(),i.setStart(d.node,d.offset),r.removeAllRanges(),h>u?(r.addRange(i),r.extend(m.node,m.offset)):(i.setEnd(m.node,m.offset),r.addRange(i)))}}for(i=[],r=o;r=r.parentNode;)r.nodeType===1&&i.push({element:r,left:r.scrollLeft,top:r.scrollTop});for(typeof o.focus=="function"&&o.focus(),o=0;o<i.length;o++)r=i[o],r.element.scrollLeft=r.left,r.element.scrollTop=r.top}}var U0=f&&"documentMode"in document&&11>=document.documentMode,di=null,wu=null,gs=null,ku=!1;function ip(r,i,o){var u=o.window===o?o.document:o.nodeType===9?o:o.ownerDocument;ku||di==null||di!==So(u)||(u=di,"selectionStart"in u&&vu(u)?u={start:u.selectionStart,end:u.selectionEnd}:(u=(u.ownerDocument&&u.ownerDocument.defaultView||window).getSelection(),u={anchorNode:u.anchorNode,anchorOffset:u.anchorOffset,focusNode:u.focusNode,focusOffset:u.focusOffset}),gs&&ms(gs,u)||(gs=u,u=$o(wu,"onSelect"),0<u.length&&(i=new du("onSelect","select",null,i,o),r.push({event:i,listeners:u}),i.target=di)))}function jo(r,i){var o={};return o[r.toLowerCase()]=i.toLowerCase(),o["Webkit"+r]="webkit"+i,o["Moz"+r]="moz"+i,o}var hi={animationend:jo("Animation","AnimationEnd"),animationiteration:jo("Animation","AnimationIteration"),animationstart:jo("Animation","AnimationStart"),transitionend:jo("Transition","TransitionEnd")},Eu={},sp={};f&&(sp=document.createElement("div").style,"AnimationEvent"in window||(delete hi.animationend.animation,delete hi.animationiteration.animation,delete hi.animationstart.animation),"TransitionEvent"in window||delete hi.transitionend.transition);function Ho(r){if(Eu[r])return Eu[r];if(!hi[r])return r;var i=hi[r],o;for(o in i)if(i.hasOwnProperty(o)&&o in sp)return Eu[r]=i[o];return r}var op=Ho("animationend"),ap=Ho("animationiteration"),lp=Ho("animationstart"),up=Ho("transitionend"),cp=new Map,dp="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function jn(r,i){cp.set(r,i),l(i,[r])}for(var Cu=0;Cu<dp.length;Cu++){var Su=dp[Cu],z0=Su.toLowerCase(),B0=Su[0].toUpperCase()+Su.slice(1);jn(z0,"on"+B0)}jn(op,"onAnimationEnd"),jn(ap,"onAnimationIteration"),jn(lp,"onAnimationStart"),jn("dblclick","onDoubleClick"),jn("focusin","onFocus"),jn("focusout","onBlur"),jn(up,"onTransitionEnd"),c("onMouseEnter",["mouseout","mouseover"]),c("onMouseLeave",["mouseout","mouseover"]),c("onPointerEnter",["pointerout","pointerover"]),c("onPointerLeave",["pointerout","pointerover"]),l("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),l("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),l("onBeforeInput",["compositionend","keypress","textInput","paste"]),l("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),l("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),l("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var _s="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),V0=new Set("cancel close invalid load scroll toggle".split(" ").concat(_s));function hp(r,i,o){var u=r.type||"unknown-event";r.currentTarget=o,z1(u,i,void 0,r),r.currentTarget=null}function fp(r,i){i=(i&4)!==0;for(var o=0;o<r.length;o++){var u=r[o],d=u.event;u=u.listeners;e:{var h=void 0;if(i)for(var m=u.length-1;0<=m;m--){var _=u[m],k=_.instance,T=_.currentTarget;if(_=_.listener,k!==h&&d.isPropagationStopped())break e;hp(d,_,T),h=k}else for(m=0;m<u.length;m++){if(_=u[m],k=_.instance,T=_.currentTarget,_=_.listener,k!==h&&d.isPropagationStopped())break e;hp(d,_,T),h=k}}}if(Ro)throw r=tu,Ro=!1,tu=null,r}function Ee(r,i){var o=i[Ou];o===void 0&&(o=i[Ou]=new Set);var u=r+"__bubble";o.has(u)||(pp(i,r,2,!1),o.add(u))}function Iu(r,i,o){var u=0;i&&(u|=4),pp(o,r,u,i)}var Wo="_reactListening"+Math.random().toString(36).slice(2);function ys(r){if(!r[Wo]){r[Wo]=!0,s.forEach(function(o){o!=="selectionchange"&&(V0.has(o)||Iu(o,!1,r),Iu(o,!0,r))});var i=r.nodeType===9?r:r.ownerDocument;i===null||i[Wo]||(i[Wo]=!0,Iu("selectionchange",!1,i))}}function pp(r,i,o,u){switch(Ff(i)){case 1:var d=t0;break;case 4:d=n0;break;default:d=lu}o=d.bind(null,i,o,r),d=void 0,!eu||i!=="touchstart"&&i!=="touchmove"&&i!=="wheel"||(d=!0),u?d!==void 0?r.addEventListener(i,o,{capture:!0,passive:d}):r.addEventListener(i,o,!0):d!==void 0?r.addEventListener(i,o,{passive:d}):r.addEventListener(i,o,!1)}function Tu(r,i,o,u,d){var h=u;if((i&1)===0&&(i&2)===0&&u!==null)e:for(;;){if(u===null)return;var m=u.tag;if(m===3||m===4){var _=u.stateNode.containerInfo;if(_===d||_.nodeType===8&&_.parentNode===d)break;if(m===4)for(m=u.return;m!==null;){var k=m.tag;if((k===3||k===4)&&(k=m.stateNode.containerInfo,k===d||k.nodeType===8&&k.parentNode===d))return;m=m.return}for(;_!==null;){if(m=Sr(_),m===null)return;if(k=m.tag,k===5||k===6){u=h=m;continue e}_=_.parentNode}}u=u.return}vf(function(){var T=h,x=Xl(o),O=[];e:{var P=cp.get(r);if(P!==void 0){var F=du,j=r;switch(r){case"keypress":if(Uo(o)===0)break e;case"keydown":case"keyup":F=_0;break;case"focusin":j="focus",F=pu;break;case"focusout":j="blur",F=pu;break;case"beforeblur":case"afterblur":F=pu;break;case"click":if(o.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":F=Bf;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":F=s0;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":F=w0;break;case op:case ap:case lp:F=l0;break;case up:F=E0;break;case"scroll":F=r0;break;case"wheel":F=S0;break;case"copy":case"cut":case"paste":F=c0;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":F=jf}var H=(i&4)!==0,Le=!H&&r==="scroll",S=H?P!==null?P+"Capture":null:P;H=[];for(var E=T,I;E!==null;){I=E;var b=I.stateNode;if(I.tag===5&&b!==null&&(I=b,S!==null&&(b=es(E,S),b!=null&&H.push(vs(E,b,I)))),Le)break;E=E.return}0<H.length&&(P=new F(P,j,null,o,x),O.push({event:P,listeners:H}))}}if((i&7)===0){e:{if(P=r==="mouseover"||r==="pointerover",F=r==="mouseout"||r==="pointerout",P&&o!==Yl&&(j=o.relatedTarget||o.fromElement)&&(Sr(j)||j[wn]))break e;if((F||P)&&(P=x.window===x?x:(P=x.ownerDocument)?P.defaultView||P.parentWindow:window,F?(j=o.relatedTarget||o.toElement,F=T,j=j?Sr(j):null,j!==null&&(Le=Cr(j),j!==Le||j.tag!==5&&j.tag!==6)&&(j=null)):(F=null,j=T),F!==j)){if(H=Bf,b="onMouseLeave",S="onMouseEnter",E="mouse",(r==="pointerout"||r==="pointerover")&&(H=jf,b="onPointerLeave",S="onPointerEnter",E="pointer"),Le=F==null?P:mi(F),I=j==null?P:mi(j),P=new H(b,E+"leave",F,o,x),P.target=Le,P.relatedTarget=I,b=null,Sr(x)===T&&(H=new H(S,E+"enter",j,o,x),H.target=I,H.relatedTarget=Le,b=H),Le=b,F&&j)t:{for(H=F,S=j,E=0,I=H;I;I=fi(I))E++;for(I=0,b=S;b;b=fi(b))I++;for(;0<E-I;)H=fi(H),E--;for(;0<I-E;)S=fi(S),I--;for(;E--;){if(H===S||S!==null&&H===S.alternate)break t;H=fi(H),S=fi(S)}H=null}else H=null;F!==null&&mp(O,P,F,H,!1),j!==null&&Le!==null&&mp(O,Le,j,H,!0)}}e:{if(P=T?mi(T):window,F=P.nodeName&&P.nodeName.toLowerCase(),F==="select"||F==="input"&&P.type==="file")var W=x0;else if(Gf(P))if(Yf)W=D0;else{W=M0;var $=O0}else(F=P.nodeName)&&F.toLowerCase()==="input"&&(P.type==="checkbox"||P.type==="radio")&&(W=b0);if(W&&(W=W(r,T))){Qf(O,W,o,x);break e}$&&$(r,P,T),r==="focusout"&&($=P._wrapperState)&&$.controlled&&P.type==="number"&&$l(P,"number",P.value)}switch($=T?mi(T):window,r){case"focusin":(Gf($)||$.contentEditable==="true")&&(di=$,wu=T,gs=null);break;case"focusout":gs=wu=di=null;break;case"mousedown":ku=!0;break;case"contextmenu":case"mouseup":case"dragend":ku=!1,ip(O,o,x);break;case"selectionchange":if(U0)break;case"keydown":case"keyup":ip(O,o,x)}var q;if(gu)e:{switch(r){case"compositionstart":var Q="onCompositionStart";break e;case"compositionend":Q="onCompositionEnd";break e;case"compositionupdate":Q="onCompositionUpdate";break e}Q=void 0}else ci?qf(r,o)&&(Q="onCompositionEnd"):r==="keydown"&&o.keyCode===229&&(Q="onCompositionStart");Q&&(Hf&&o.locale!=="ko"&&(ci||Q!=="onCompositionStart"?Q==="onCompositionEnd"&&ci&&(q=Uf()):(Vn=x,cu="value"in Vn?Vn.value:Vn.textContent,ci=!0)),$=$o(T,Q),0<$.length&&(Q=new Vf(Q,r,null,o,x),O.push({event:Q,listeners:$}),q?Q.data=q:(q=Kf(o),q!==null&&(Q.data=q)))),(q=T0?R0(r,o):N0(r,o))&&(T=$o(T,"onBeforeInput"),0<T.length&&(x=new Vf("onBeforeInput","beforeinput",null,o,x),O.push({event:x,listeners:T}),x.data=q))}fp(O,i)})}function vs(r,i,o){return{instance:r,listener:i,currentTarget:o}}function $o(r,i){for(var o=i+"Capture",u=[];r!==null;){var d=r,h=d.stateNode;d.tag===5&&h!==null&&(d=h,h=es(r,o),h!=null&&u.unshift(vs(r,h,d)),h=es(r,i),h!=null&&u.push(vs(r,h,d))),r=r.return}return u}function fi(r){if(r===null)return null;do r=r.return;while(r&&r.tag!==5);return r||null}function mp(r,i,o,u,d){for(var h=i._reactName,m=[];o!==null&&o!==u;){var _=o,k=_.alternate,T=_.stateNode;if(k!==null&&k===u)break;_.tag===5&&T!==null&&(_=T,d?(k=es(o,h),k!=null&&m.unshift(vs(o,k,_))):d||(k=es(o,h),k!=null&&m.push(vs(o,k,_)))),o=o.return}m.length!==0&&r.push({event:i,listeners:m})}var j0=/\r\n?/g,H0=/\u0000|\uFFFD/g;function gp(r){return(typeof r=="string"?r:""+r).replace(j0,`
`).replace(H0,"")}function qo(r,i,o){if(i=gp(i),gp(r)!==i&&o)throw Error(n(425))}function Ko(){}var Ru=null,Nu=null;function Pu(r,i){return r==="textarea"||r==="noscript"||typeof i.children=="string"||typeof i.children=="number"||typeof i.dangerouslySetInnerHTML=="object"&&i.dangerouslySetInnerHTML!==null&&i.dangerouslySetInnerHTML.__html!=null}var Au=typeof setTimeout=="function"?setTimeout:void 0,W0=typeof clearTimeout=="function"?clearTimeout:void 0,_p=typeof Promise=="function"?Promise:void 0,$0=typeof queueMicrotask=="function"?queueMicrotask:typeof _p<"u"?function(r){return _p.resolve(null).then(r).catch(q0)}:Au;function q0(r){setTimeout(function(){throw r})}function xu(r,i){var o=i,u=0;do{var d=o.nextSibling;if(r.removeChild(o),d&&d.nodeType===8)if(o=d.data,o==="/$"){if(u===0){r.removeChild(d),us(i);return}u--}else o!=="$"&&o!=="$?"&&o!=="$!"||u++;o=d}while(o);us(i)}function Hn(r){for(;r!=null;r=r.nextSibling){var i=r.nodeType;if(i===1||i===3)break;if(i===8){if(i=r.data,i==="$"||i==="$!"||i==="$?")break;if(i==="/$")return null}}return r}function yp(r){r=r.previousSibling;for(var i=0;r;){if(r.nodeType===8){var o=r.data;if(o==="$"||o==="$!"||o==="$?"){if(i===0)return r;i--}else o==="/$"&&i++}r=r.previousSibling}return null}var pi=Math.random().toString(36).slice(2),un="__reactFiber$"+pi,ws="__reactProps$"+pi,wn="__reactContainer$"+pi,Ou="__reactEvents$"+pi,K0="__reactListeners$"+pi,G0="__reactHandles$"+pi;function Sr(r){var i=r[un];if(i)return i;for(var o=r.parentNode;o;){if(i=o[wn]||o[un]){if(o=i.alternate,i.child!==null||o!==null&&o.child!==null)for(r=yp(r);r!==null;){if(o=r[un])return o;r=yp(r)}return i}r=o,o=r.parentNode}return null}function ks(r){return r=r[un]||r[wn],!r||r.tag!==5&&r.tag!==6&&r.tag!==13&&r.tag!==3?null:r}function mi(r){if(r.tag===5||r.tag===6)return r.stateNode;throw Error(n(33))}function Go(r){return r[ws]||null}var Mu=[],gi=-1;function Wn(r){return{current:r}}function Ce(r){0>gi||(r.current=Mu[gi],Mu[gi]=null,gi--)}function ve(r,i){gi++,Mu[gi]=r.current,r.current=i}var $n={},Ze=Wn($n),ht=Wn(!1),Ir=$n;function _i(r,i){var o=r.type.contextTypes;if(!o)return $n;var u=r.stateNode;if(u&&u.__reactInternalMemoizedUnmaskedChildContext===i)return u.__reactInternalMemoizedMaskedChildContext;var d={},h;for(h in o)d[h]=i[h];return u&&(r=r.stateNode,r.__reactInternalMemoizedUnmaskedChildContext=i,r.__reactInternalMemoizedMaskedChildContext=d),d}function ft(r){return r=r.childContextTypes,r!=null}function Qo(){Ce(ht),Ce(Ze)}function vp(r,i,o){if(Ze.current!==$n)throw Error(n(168));ve(Ze,i),ve(ht,o)}function wp(r,i,o){var u=r.stateNode;if(i=i.childContextTypes,typeof u.getChildContext!="function")return o;u=u.getChildContext();for(var d in u)if(!(d in i))throw Error(n(108,ye(r)||"Unknown",d));return V({},o,u)}function Yo(r){return r=(r=r.stateNode)&&r.__reactInternalMemoizedMergedChildContext||$n,Ir=Ze.current,ve(Ze,r),ve(ht,ht.current),!0}function kp(r,i,o){var u=r.stateNode;if(!u)throw Error(n(169));o?(r=wp(r,i,Ir),u.__reactInternalMemoizedMergedChildContext=r,Ce(ht),Ce(Ze),ve(Ze,r)):Ce(ht),ve(ht,o)}var kn=null,Xo=!1,bu=!1;function Ep(r){kn===null?kn=[r]:kn.push(r)}function Q0(r){Xo=!0,Ep(r)}function qn(){if(!bu&&kn!==null){bu=!0;var r=0,i=me;try{var o=kn;for(me=1;r<o.length;r++){var u=o[r];do u=u(!0);while(u!==null)}kn=null,Xo=!1}catch(d){throw kn!==null&&(kn=kn.slice(r+1)),Sf(nu,qn),d}finally{me=i,bu=!1}}return null}var yi=[],vi=0,Jo=null,Zo=0,Ot=[],Mt=0,Tr=null,En=1,Cn="";function Rr(r,i){yi[vi++]=Zo,yi[vi++]=Jo,Jo=r,Zo=i}function Cp(r,i,o){Ot[Mt++]=En,Ot[Mt++]=Cn,Ot[Mt++]=Tr,Tr=r;var u=En;r=Cn;var d=32-$t(u)-1;u&=~(1<<d),o+=1;var h=32-$t(i)+d;if(30<h){var m=d-d%5;h=(u&(1<<m)-1).toString(32),u>>=m,d-=m,En=1<<32-$t(i)+d|o<<d|u,Cn=h+r}else En=1<<h|o<<d|u,Cn=r}function Du(r){r.return!==null&&(Rr(r,1),Cp(r,1,0))}function Lu(r){for(;r===Jo;)Jo=yi[--vi],yi[vi]=null,Zo=yi[--vi],yi[vi]=null;for(;r===Tr;)Tr=Ot[--Mt],Ot[Mt]=null,Cn=Ot[--Mt],Ot[Mt]=null,En=Ot[--Mt],Ot[Mt]=null}var Tt=null,Rt=null,Ie=!1,Kt=null;function Sp(r,i){var o=Ft(5,null,null,0);o.elementType="DELETED",o.stateNode=i,o.return=r,i=r.deletions,i===null?(r.deletions=[o],r.flags|=16):i.push(o)}function Ip(r,i){switch(r.tag){case 5:var o=r.type;return i=i.nodeType!==1||o.toLowerCase()!==i.nodeName.toLowerCase()?null:i,i!==null?(r.stateNode=i,Tt=r,Rt=Hn(i.firstChild),!0):!1;case 6:return i=r.pendingProps===""||i.nodeType!==3?null:i,i!==null?(r.stateNode=i,Tt=r,Rt=null,!0):!1;case 13:return i=i.nodeType!==8?null:i,i!==null?(o=Tr!==null?{id:En,overflow:Cn}:null,r.memoizedState={dehydrated:i,treeContext:o,retryLane:1073741824},o=Ft(18,null,null,0),o.stateNode=i,o.return=r,r.child=o,Tt=r,Rt=null,!0):!1;default:return!1}}function Fu(r){return(r.mode&1)!==0&&(r.flags&128)===0}function Uu(r){if(Ie){var i=Rt;if(i){var o=i;if(!Ip(r,i)){if(Fu(r))throw Error(n(418));i=Hn(o.nextSibling);var u=Tt;i&&Ip(r,i)?Sp(u,o):(r.flags=r.flags&-4097|2,Ie=!1,Tt=r)}}else{if(Fu(r))throw Error(n(418));r.flags=r.flags&-4097|2,Ie=!1,Tt=r}}}function Tp(r){for(r=r.return;r!==null&&r.tag!==5&&r.tag!==3&&r.tag!==13;)r=r.return;Tt=r}function ea(r){if(r!==Tt)return!1;if(!Ie)return Tp(r),Ie=!0,!1;var i;if((i=r.tag!==3)&&!(i=r.tag!==5)&&(i=r.type,i=i!=="head"&&i!=="body"&&!Pu(r.type,r.memoizedProps)),i&&(i=Rt)){if(Fu(r))throw Rp(),Error(n(418));for(;i;)Sp(r,i),i=Hn(i.nextSibling)}if(Tp(r),r.tag===13){if(r=r.memoizedState,r=r!==null?r.dehydrated:null,!r)throw Error(n(317));e:{for(r=r.nextSibling,i=0;r;){if(r.nodeType===8){var o=r.data;if(o==="/$"){if(i===0){Rt=Hn(r.nextSibling);break e}i--}else o!=="$"&&o!=="$!"&&o!=="$?"||i++}r=r.nextSibling}Rt=null}}else Rt=Tt?Hn(r.stateNode.nextSibling):null;return!0}function Rp(){for(var r=Rt;r;)r=Hn(r.nextSibling)}function wi(){Rt=Tt=null,Ie=!1}function zu(r){Kt===null?Kt=[r]:Kt.push(r)}var Y0=ee.ReactCurrentBatchConfig;function Es(r,i,o){if(r=o.ref,r!==null&&typeof r!="function"&&typeof r!="object"){if(o._owner){if(o=o._owner,o){if(o.tag!==1)throw Error(n(309));var u=o.stateNode}if(!u)throw Error(n(147,r));var d=u,h=""+r;return i!==null&&i.ref!==null&&typeof i.ref=="function"&&i.ref._stringRef===h?i.ref:(i=function(m){var _=d.refs;m===null?delete _[h]:_[h]=m},i._stringRef=h,i)}if(typeof r!="string")throw Error(n(284));if(!o._owner)throw Error(n(290,r))}return r}function ta(r,i){throw r=Object.prototype.toString.call(i),Error(n(31,r==="[object Object]"?"object with keys {"+Object.keys(i).join(", ")+"}":r))}function Np(r){var i=r._init;return i(r._payload)}function Pp(r){function i(S,E){if(r){var I=S.deletions;I===null?(S.deletions=[E],S.flags|=16):I.push(E)}}function o(S,E){if(!r)return null;for(;E!==null;)i(S,E),E=E.sibling;return null}function u(S,E){for(S=new Map;E!==null;)E.key!==null?S.set(E.key,E):S.set(E.index,E),E=E.sibling;return S}function d(S,E){return S=er(S,E),S.index=0,S.sibling=null,S}function h(S,E,I){return S.index=I,r?(I=S.alternate,I!==null?(I=I.index,I<E?(S.flags|=2,E):I):(S.flags|=2,E)):(S.flags|=1048576,E)}function m(S){return r&&S.alternate===null&&(S.flags|=2),S}function _(S,E,I,b){return E===null||E.tag!==6?(E=Ac(I,S.mode,b),E.return=S,E):(E=d(E,I),E.return=S,E)}function k(S,E,I,b){var W=I.type;return W===ze?x(S,E,I.props.children,b,I.key):E!==null&&(E.elementType===W||typeof W=="object"&&W!==null&&W.$$typeof===dt&&Np(W)===E.type)?(b=d(E,I.props),b.ref=Es(S,E,I),b.return=S,b):(b=Ia(I.type,I.key,I.props,null,S.mode,b),b.ref=Es(S,E,I),b.return=S,b)}function T(S,E,I,b){return E===null||E.tag!==4||E.stateNode.containerInfo!==I.containerInfo||E.stateNode.implementation!==I.implementation?(E=xc(I,S.mode,b),E.return=S,E):(E=d(E,I.children||[]),E.return=S,E)}function x(S,E,I,b,W){return E===null||E.tag!==7?(E=Dr(I,S.mode,b,W),E.return=S,E):(E=d(E,I),E.return=S,E)}function O(S,E,I){if(typeof E=="string"&&E!==""||typeof E=="number")return E=Ac(""+E,S.mode,I),E.return=S,E;if(typeof E=="object"&&E!==null){switch(E.$$typeof){case Ue:return I=Ia(E.type,E.key,E.props,null,S.mode,I),I.ref=Es(S,null,E),I.return=S,I;case Re:return E=xc(E,S.mode,I),E.return=S,E;case dt:var b=E._init;return O(S,b(E._payload),I)}if(Xi(E)||G(E))return E=Dr(E,S.mode,I,null),E.return=S,E;ta(S,E)}return null}function P(S,E,I,b){var W=E!==null?E.key:null;if(typeof I=="string"&&I!==""||typeof I=="number")return W!==null?null:_(S,E,""+I,b);if(typeof I=="object"&&I!==null){switch(I.$$typeof){case Ue:return I.key===W?k(S,E,I,b):null;case Re:return I.key===W?T(S,E,I,b):null;case dt:return W=I._init,P(S,E,W(I._payload),b)}if(Xi(I)||G(I))return W!==null?null:x(S,E,I,b,null);ta(S,I)}return null}function F(S,E,I,b,W){if(typeof b=="string"&&b!==""||typeof b=="number")return S=S.get(I)||null,_(E,S,""+b,W);if(typeof b=="object"&&b!==null){switch(b.$$typeof){case Ue:return S=S.get(b.key===null?I:b.key)||null,k(E,S,b,W);case Re:return S=S.get(b.key===null?I:b.key)||null,T(E,S,b,W);case dt:var $=b._init;return F(S,E,I,$(b._payload),W)}if(Xi(b)||G(b))return S=S.get(I)||null,x(E,S,b,W,null);ta(E,b)}return null}function j(S,E,I,b){for(var W=null,$=null,q=E,Q=E=0,qe=null;q!==null&&Q<I.length;Q++){q.index>Q?(qe=q,q=null):qe=q.sibling;var le=P(S,q,I[Q],b);if(le===null){q===null&&(q=qe);break}r&&q&&le.alternate===null&&i(S,q),E=h(le,E,Q),$===null?W=le:$.sibling=le,$=le,q=qe}if(Q===I.length)return o(S,q),Ie&&Rr(S,Q),W;if(q===null){for(;Q<I.length;Q++)q=O(S,I[Q],b),q!==null&&(E=h(q,E,Q),$===null?W=q:$.sibling=q,$=q);return Ie&&Rr(S,Q),W}for(q=u(S,q);Q<I.length;Q++)qe=F(q,S,Q,I[Q],b),qe!==null&&(r&&qe.alternate!==null&&q.delete(qe.key===null?Q:qe.key),E=h(qe,E,Q),$===null?W=qe:$.sibling=qe,$=qe);return r&&q.forEach(function(tr){return i(S,tr)}),Ie&&Rr(S,Q),W}function H(S,E,I,b){var W=G(I);if(typeof W!="function")throw Error(n(150));if(I=W.call(I),I==null)throw Error(n(151));for(var $=W=null,q=E,Q=E=0,qe=null,le=I.next();q!==null&&!le.done;Q++,le=I.next()){q.index>Q?(qe=q,q=null):qe=q.sibling;var tr=P(S,q,le.value,b);if(tr===null){q===null&&(q=qe);break}r&&q&&tr.alternate===null&&i(S,q),E=h(tr,E,Q),$===null?W=tr:$.sibling=tr,$=tr,q=qe}if(le.done)return o(S,q),Ie&&Rr(S,Q),W;if(q===null){for(;!le.done;Q++,le=I.next())le=O(S,le.value,b),le!==null&&(E=h(le,E,Q),$===null?W=le:$.sibling=le,$=le);return Ie&&Rr(S,Q),W}for(q=u(S,q);!le.done;Q++,le=I.next())le=F(q,S,Q,le.value,b),le!==null&&(r&&le.alternate!==null&&q.delete(le.key===null?Q:le.key),E=h(le,E,Q),$===null?W=le:$.sibling=le,$=le);return r&&q.forEach(function(Pw){return i(S,Pw)}),Ie&&Rr(S,Q),W}function Le(S,E,I,b){if(typeof I=="object"&&I!==null&&I.type===ze&&I.key===null&&(I=I.props.children),typeof I=="object"&&I!==null){switch(I.$$typeof){case Ue:e:{for(var W=I.key,$=E;$!==null;){if($.key===W){if(W=I.type,W===ze){if($.tag===7){o(S,$.sibling),E=d($,I.props.children),E.return=S,S=E;break e}}else if($.elementType===W||typeof W=="object"&&W!==null&&W.$$typeof===dt&&Np(W)===$.type){o(S,$.sibling),E=d($,I.props),E.ref=Es(S,$,I),E.return=S,S=E;break e}o(S,$);break}else i(S,$);$=$.sibling}I.type===ze?(E=Dr(I.props.children,S.mode,b,I.key),E.return=S,S=E):(b=Ia(I.type,I.key,I.props,null,S.mode,b),b.ref=Es(S,E,I),b.return=S,S=b)}return m(S);case Re:e:{for($=I.key;E!==null;){if(E.key===$)if(E.tag===4&&E.stateNode.containerInfo===I.containerInfo&&E.stateNode.implementation===I.implementation){o(S,E.sibling),E=d(E,I.children||[]),E.return=S,S=E;break e}else{o(S,E);break}else i(S,E);E=E.sibling}E=xc(I,S.mode,b),E.return=S,S=E}return m(S);case dt:return $=I._init,Le(S,E,$(I._payload),b)}if(Xi(I))return j(S,E,I,b);if(G(I))return H(S,E,I,b);ta(S,I)}return typeof I=="string"&&I!==""||typeof I=="number"?(I=""+I,E!==null&&E.tag===6?(o(S,E.sibling),E=d(E,I),E.return=S,S=E):(o(S,E),E=Ac(I,S.mode,b),E.return=S,S=E),m(S)):o(S,E)}return Le}var ki=Pp(!0),Ap=Pp(!1),na=Wn(null),ra=null,Ei=null,Bu=null;function Vu(){Bu=Ei=ra=null}function ju(r){var i=na.current;Ce(na),r._currentValue=i}function Hu(r,i,o){for(;r!==null;){var u=r.alternate;if((r.childLanes&i)!==i?(r.childLanes|=i,u!==null&&(u.childLanes|=i)):u!==null&&(u.childLanes&i)!==i&&(u.childLanes|=i),r===o)break;r=r.return}}function Ci(r,i){ra=r,Bu=Ei=null,r=r.dependencies,r!==null&&r.firstContext!==null&&((r.lanes&i)!==0&&(pt=!0),r.firstContext=null)}function bt(r){var i=r._currentValue;if(Bu!==r)if(r={context:r,memoizedValue:i,next:null},Ei===null){if(ra===null)throw Error(n(308));Ei=r,ra.dependencies={lanes:0,firstContext:r}}else Ei=Ei.next=r;return i}var Nr=null;function Wu(r){Nr===null?Nr=[r]:Nr.push(r)}function xp(r,i,o,u){var d=i.interleaved;return d===null?(o.next=o,Wu(i)):(o.next=d.next,d.next=o),i.interleaved=o,Sn(r,u)}function Sn(r,i){r.lanes|=i;var o=r.alternate;for(o!==null&&(o.lanes|=i),o=r,r=r.return;r!==null;)r.childLanes|=i,o=r.alternate,o!==null&&(o.childLanes|=i),o=r,r=r.return;return o.tag===3?o.stateNode:null}var Kn=!1;function $u(r){r.updateQueue={baseState:r.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Op(r,i){r=r.updateQueue,i.updateQueue===r&&(i.updateQueue={baseState:r.baseState,firstBaseUpdate:r.firstBaseUpdate,lastBaseUpdate:r.lastBaseUpdate,shared:r.shared,effects:r.effects})}function In(r,i){return{eventTime:r,lane:i,tag:0,payload:null,callback:null,next:null}}function Gn(r,i,o){var u=r.updateQueue;if(u===null)return null;if(u=u.shared,(se&2)!==0){var d=u.pending;return d===null?i.next=i:(i.next=d.next,d.next=i),u.pending=i,Sn(r,o)}return d=u.interleaved,d===null?(i.next=i,Wu(u)):(i.next=d.next,d.next=i),u.interleaved=i,Sn(r,o)}function ia(r,i,o){if(i=i.updateQueue,i!==null&&(i=i.shared,(o&4194240)!==0)){var u=i.lanes;u&=r.pendingLanes,o|=u,i.lanes=o,su(r,o)}}function Mp(r,i){var o=r.updateQueue,u=r.alternate;if(u!==null&&(u=u.updateQueue,o===u)){var d=null,h=null;if(o=o.firstBaseUpdate,o!==null){do{var m={eventTime:o.eventTime,lane:o.lane,tag:o.tag,payload:o.payload,callback:o.callback,next:null};h===null?d=h=m:h=h.next=m,o=o.next}while(o!==null);h===null?d=h=i:h=h.next=i}else d=h=i;o={baseState:u.baseState,firstBaseUpdate:d,lastBaseUpdate:h,shared:u.shared,effects:u.effects},r.updateQueue=o;return}r=o.lastBaseUpdate,r===null?o.firstBaseUpdate=i:r.next=i,o.lastBaseUpdate=i}function sa(r,i,o,u){var d=r.updateQueue;Kn=!1;var h=d.firstBaseUpdate,m=d.lastBaseUpdate,_=d.shared.pending;if(_!==null){d.shared.pending=null;var k=_,T=k.next;k.next=null,m===null?h=T:m.next=T,m=k;var x=r.alternate;x!==null&&(x=x.updateQueue,_=x.lastBaseUpdate,_!==m&&(_===null?x.firstBaseUpdate=T:_.next=T,x.lastBaseUpdate=k))}if(h!==null){var O=d.baseState;m=0,x=T=k=null,_=h;do{var P=_.lane,F=_.eventTime;if((u&P)===P){x!==null&&(x=x.next={eventTime:F,lane:0,tag:_.tag,payload:_.payload,callback:_.callback,next:null});e:{var j=r,H=_;switch(P=i,F=o,H.tag){case 1:if(j=H.payload,typeof j=="function"){O=j.call(F,O,P);break e}O=j;break e;case 3:j.flags=j.flags&-65537|128;case 0:if(j=H.payload,P=typeof j=="function"?j.call(F,O,P):j,P==null)break e;O=V({},O,P);break e;case 2:Kn=!0}}_.callback!==null&&_.lane!==0&&(r.flags|=64,P=d.effects,P===null?d.effects=[_]:P.push(_))}else F={eventTime:F,lane:P,tag:_.tag,payload:_.payload,callback:_.callback,next:null},x===null?(T=x=F,k=O):x=x.next=F,m|=P;if(_=_.next,_===null){if(_=d.shared.pending,_===null)break;P=_,_=P.next,P.next=null,d.lastBaseUpdate=P,d.shared.pending=null}}while(!0);if(x===null&&(k=O),d.baseState=k,d.firstBaseUpdate=T,d.lastBaseUpdate=x,i=d.shared.interleaved,i!==null){d=i;do m|=d.lane,d=d.next;while(d!==i)}else h===null&&(d.shared.lanes=0);xr|=m,r.lanes=m,r.memoizedState=O}}function bp(r,i,o){if(r=i.effects,i.effects=null,r!==null)for(i=0;i<r.length;i++){var u=r[i],d=u.callback;if(d!==null){if(u.callback=null,u=o,typeof d!="function")throw Error(n(191,d));d.call(u)}}}var Cs={},cn=Wn(Cs),Ss=Wn(Cs),Is=Wn(Cs);function Pr(r){if(r===Cs)throw Error(n(174));return r}function qu(r,i){switch(ve(Is,i),ve(Ss,r),ve(cn,Cs),r=i.nodeType,r){case 9:case 11:i=(i=i.documentElement)?i.namespaceURI:Kl(null,"");break;default:r=r===8?i.parentNode:i,i=r.namespaceURI||null,r=r.tagName,i=Kl(i,r)}Ce(cn),ve(cn,i)}function Si(){Ce(cn),Ce(Ss),Ce(Is)}function Dp(r){Pr(Is.current);var i=Pr(cn.current),o=Kl(i,r.type);i!==o&&(ve(Ss,r),ve(cn,o))}function Ku(r){Ss.current===r&&(Ce(cn),Ce(Ss))}var Ne=Wn(0);function oa(r){for(var i=r;i!==null;){if(i.tag===13){var o=i.memoizedState;if(o!==null&&(o=o.dehydrated,o===null||o.data==="$?"||o.data==="$!"))return i}else if(i.tag===19&&i.memoizedProps.revealOrder!==void 0){if((i.flags&128)!==0)return i}else if(i.child!==null){i.child.return=i,i=i.child;continue}if(i===r)break;for(;i.sibling===null;){if(i.return===null||i.return===r)return null;i=i.return}i.sibling.return=i.return,i=i.sibling}return null}var Gu=[];function Qu(){for(var r=0;r<Gu.length;r++)Gu[r]._workInProgressVersionPrimary=null;Gu.length=0}var aa=ee.ReactCurrentDispatcher,Yu=ee.ReactCurrentBatchConfig,Ar=0,Pe=null,Be=null,We=null,la=!1,Ts=!1,Rs=0,X0=0;function et(){throw Error(n(321))}function Xu(r,i){if(i===null)return!1;for(var o=0;o<i.length&&o<r.length;o++)if(!qt(r[o],i[o]))return!1;return!0}function Ju(r,i,o,u,d,h){if(Ar=h,Pe=i,i.memoizedState=null,i.updateQueue=null,i.lanes=0,aa.current=r===null||r.memoizedState===null?tw:nw,r=o(u,d),Ts){h=0;do{if(Ts=!1,Rs=0,25<=h)throw Error(n(301));h+=1,We=Be=null,i.updateQueue=null,aa.current=rw,r=o(u,d)}while(Ts)}if(aa.current=da,i=Be!==null&&Be.next!==null,Ar=0,We=Be=Pe=null,la=!1,i)throw Error(n(300));return r}function Zu(){var r=Rs!==0;return Rs=0,r}function dn(){var r={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return We===null?Pe.memoizedState=We=r:We=We.next=r,We}function Dt(){if(Be===null){var r=Pe.alternate;r=r!==null?r.memoizedState:null}else r=Be.next;var i=We===null?Pe.memoizedState:We.next;if(i!==null)We=i,Be=r;else{if(r===null)throw Error(n(310));Be=r,r={memoizedState:Be.memoizedState,baseState:Be.baseState,baseQueue:Be.baseQueue,queue:Be.queue,next:null},We===null?Pe.memoizedState=We=r:We=We.next=r}return We}function Ns(r,i){return typeof i=="function"?i(r):i}function ec(r){var i=Dt(),o=i.queue;if(o===null)throw Error(n(311));o.lastRenderedReducer=r;var u=Be,d=u.baseQueue,h=o.pending;if(h!==null){if(d!==null){var m=d.next;d.next=h.next,h.next=m}u.baseQueue=d=h,o.pending=null}if(d!==null){h=d.next,u=u.baseState;var _=m=null,k=null,T=h;do{var x=T.lane;if((Ar&x)===x)k!==null&&(k=k.next={lane:0,action:T.action,hasEagerState:T.hasEagerState,eagerState:T.eagerState,next:null}),u=T.hasEagerState?T.eagerState:r(u,T.action);else{var O={lane:x,action:T.action,hasEagerState:T.hasEagerState,eagerState:T.eagerState,next:null};k===null?(_=k=O,m=u):k=k.next=O,Pe.lanes|=x,xr|=x}T=T.next}while(T!==null&&T!==h);k===null?m=u:k.next=_,qt(u,i.memoizedState)||(pt=!0),i.memoizedState=u,i.baseState=m,i.baseQueue=k,o.lastRenderedState=u}if(r=o.interleaved,r!==null){d=r;do h=d.lane,Pe.lanes|=h,xr|=h,d=d.next;while(d!==r)}else d===null&&(o.lanes=0);return[i.memoizedState,o.dispatch]}function tc(r){var i=Dt(),o=i.queue;if(o===null)throw Error(n(311));o.lastRenderedReducer=r;var u=o.dispatch,d=o.pending,h=i.memoizedState;if(d!==null){o.pending=null;var m=d=d.next;do h=r(h,m.action),m=m.next;while(m!==d);qt(h,i.memoizedState)||(pt=!0),i.memoizedState=h,i.baseQueue===null&&(i.baseState=h),o.lastRenderedState=h}return[h,u]}function Lp(){}function Fp(r,i){var o=Pe,u=Dt(),d=i(),h=!qt(u.memoizedState,d);if(h&&(u.memoizedState=d,pt=!0),u=u.queue,nc(Bp.bind(null,o,u,r),[r]),u.getSnapshot!==i||h||We!==null&&We.memoizedState.tag&1){if(o.flags|=2048,Ps(9,zp.bind(null,o,u,d,i),void 0,null),$e===null)throw Error(n(349));(Ar&30)!==0||Up(o,i,d)}return d}function Up(r,i,o){r.flags|=16384,r={getSnapshot:i,value:o},i=Pe.updateQueue,i===null?(i={lastEffect:null,stores:null},Pe.updateQueue=i,i.stores=[r]):(o=i.stores,o===null?i.stores=[r]:o.push(r))}function zp(r,i,o,u){i.value=o,i.getSnapshot=u,Vp(i)&&jp(r)}function Bp(r,i,o){return o(function(){Vp(i)&&jp(r)})}function Vp(r){var i=r.getSnapshot;r=r.value;try{var o=i();return!qt(r,o)}catch{return!0}}function jp(r){var i=Sn(r,1);i!==null&&Xt(i,r,1,-1)}function Hp(r){var i=dn();return typeof r=="function"&&(r=r()),i.memoizedState=i.baseState=r,r={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Ns,lastRenderedState:r},i.queue=r,r=r.dispatch=ew.bind(null,Pe,r),[i.memoizedState,r]}function Ps(r,i,o,u){return r={tag:r,create:i,destroy:o,deps:u,next:null},i=Pe.updateQueue,i===null?(i={lastEffect:null,stores:null},Pe.updateQueue=i,i.lastEffect=r.next=r):(o=i.lastEffect,o===null?i.lastEffect=r.next=r:(u=o.next,o.next=r,r.next=u,i.lastEffect=r)),r}function Wp(){return Dt().memoizedState}function ua(r,i,o,u){var d=dn();Pe.flags|=r,d.memoizedState=Ps(1|i,o,void 0,u===void 0?null:u)}function ca(r,i,o,u){var d=Dt();u=u===void 0?null:u;var h=void 0;if(Be!==null){var m=Be.memoizedState;if(h=m.destroy,u!==null&&Xu(u,m.deps)){d.memoizedState=Ps(i,o,h,u);return}}Pe.flags|=r,d.memoizedState=Ps(1|i,o,h,u)}function $p(r,i){return ua(8390656,8,r,i)}function nc(r,i){return ca(2048,8,r,i)}function qp(r,i){return ca(4,2,r,i)}function Kp(r,i){return ca(4,4,r,i)}function Gp(r,i){if(typeof i=="function")return r=r(),i(r),function(){i(null)};if(i!=null)return r=r(),i.current=r,function(){i.current=null}}function Qp(r,i,o){return o=o!=null?o.concat([r]):null,ca(4,4,Gp.bind(null,i,r),o)}function rc(){}function Yp(r,i){var o=Dt();i=i===void 0?null:i;var u=o.memoizedState;return u!==null&&i!==null&&Xu(i,u[1])?u[0]:(o.memoizedState=[r,i],r)}function Xp(r,i){var o=Dt();i=i===void 0?null:i;var u=o.memoizedState;return u!==null&&i!==null&&Xu(i,u[1])?u[0]:(r=r(),o.memoizedState=[r,i],r)}function Jp(r,i,o){return(Ar&21)===0?(r.baseState&&(r.baseState=!1,pt=!0),r.memoizedState=o):(qt(o,i)||(o=Nf(),Pe.lanes|=o,xr|=o,r.baseState=!0),i)}function J0(r,i){var o=me;me=o!==0&&4>o?o:4,r(!0);var u=Yu.transition;Yu.transition={};try{r(!1),i()}finally{me=o,Yu.transition=u}}function Zp(){return Dt().memoizedState}function Z0(r,i,o){var u=Jn(r);if(o={lane:u,action:o,hasEagerState:!1,eagerState:null,next:null},em(r))tm(i,o);else if(o=xp(r,i,o,u),o!==null){var d=ot();Xt(o,r,u,d),nm(o,i,u)}}function ew(r,i,o){var u=Jn(r),d={lane:u,action:o,hasEagerState:!1,eagerState:null,next:null};if(em(r))tm(i,d);else{var h=r.alternate;if(r.lanes===0&&(h===null||h.lanes===0)&&(h=i.lastRenderedReducer,h!==null))try{var m=i.lastRenderedState,_=h(m,o);if(d.hasEagerState=!0,d.eagerState=_,qt(_,m)){var k=i.interleaved;k===null?(d.next=d,Wu(i)):(d.next=k.next,k.next=d),i.interleaved=d;return}}catch{}finally{}o=xp(r,i,d,u),o!==null&&(d=ot(),Xt(o,r,u,d),nm(o,i,u))}}function em(r){var i=r.alternate;return r===Pe||i!==null&&i===Pe}function tm(r,i){Ts=la=!0;var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}function nm(r,i,o){if((o&4194240)!==0){var u=i.lanes;u&=r.pendingLanes,o|=u,i.lanes=o,su(r,o)}}var da={readContext:bt,useCallback:et,useContext:et,useEffect:et,useImperativeHandle:et,useInsertionEffect:et,useLayoutEffect:et,useMemo:et,useReducer:et,useRef:et,useState:et,useDebugValue:et,useDeferredValue:et,useTransition:et,useMutableSource:et,useSyncExternalStore:et,useId:et,unstable_isNewReconciler:!1},tw={readContext:bt,useCallback:function(r,i){return dn().memoizedState=[r,i===void 0?null:i],r},useContext:bt,useEffect:$p,useImperativeHandle:function(r,i,o){return o=o!=null?o.concat([r]):null,ua(4194308,4,Gp.bind(null,i,r),o)},useLayoutEffect:function(r,i){return ua(4194308,4,r,i)},useInsertionEffect:function(r,i){return ua(4,2,r,i)},useMemo:function(r,i){var o=dn();return i=i===void 0?null:i,r=r(),o.memoizedState=[r,i],r},useReducer:function(r,i,o){var u=dn();return i=o!==void 0?o(i):i,u.memoizedState=u.baseState=i,r={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:r,lastRenderedState:i},u.queue=r,r=r.dispatch=Z0.bind(null,Pe,r),[u.memoizedState,r]},useRef:function(r){var i=dn();return r={current:r},i.memoizedState=r},useState:Hp,useDebugValue:rc,useDeferredValue:function(r){return dn().memoizedState=r},useTransition:function(){var r=Hp(!1),i=r[0];return r=J0.bind(null,r[1]),dn().memoizedState=r,[i,r]},useMutableSource:function(){},useSyncExternalStore:function(r,i,o){var u=Pe,d=dn();if(Ie){if(o===void 0)throw Error(n(407));o=o()}else{if(o=i(),$e===null)throw Error(n(349));(Ar&30)!==0||Up(u,i,o)}d.memoizedState=o;var h={value:o,getSnapshot:i};return d.queue=h,$p(Bp.bind(null,u,h,r),[r]),u.flags|=2048,Ps(9,zp.bind(null,u,h,o,i),void 0,null),o},useId:function(){var r=dn(),i=$e.identifierPrefix;if(Ie){var o=Cn,u=En;o=(u&~(1<<32-$t(u)-1)).toString(32)+o,i=":"+i+"R"+o,o=Rs++,0<o&&(i+="H"+o.toString(32)),i+=":"}else o=X0++,i=":"+i+"r"+o.toString(32)+":";return r.memoizedState=i},unstable_isNewReconciler:!1},nw={readContext:bt,useCallback:Yp,useContext:bt,useEffect:nc,useImperativeHandle:Qp,useInsertionEffect:qp,useLayoutEffect:Kp,useMemo:Xp,useReducer:ec,useRef:Wp,useState:function(){return ec(Ns)},useDebugValue:rc,useDeferredValue:function(r){var i=Dt();return Jp(i,Be.memoizedState,r)},useTransition:function(){var r=ec(Ns)[0],i=Dt().memoizedState;return[r,i]},useMutableSource:Lp,useSyncExternalStore:Fp,useId:Zp,unstable_isNewReconciler:!1},rw={readContext:bt,useCallback:Yp,useContext:bt,useEffect:nc,useImperativeHandle:Qp,useInsertionEffect:qp,useLayoutEffect:Kp,useMemo:Xp,useReducer:tc,useRef:Wp,useState:function(){return tc(Ns)},useDebugValue:rc,useDeferredValue:function(r){var i=Dt();return Be===null?i.memoizedState=r:Jp(i,Be.memoizedState,r)},useTransition:function(){var r=tc(Ns)[0],i=Dt().memoizedState;return[r,i]},useMutableSource:Lp,useSyncExternalStore:Fp,useId:Zp,unstable_isNewReconciler:!1};function Gt(r,i){if(r&&r.defaultProps){i=V({},i),r=r.defaultProps;for(var o in r)i[o]===void 0&&(i[o]=r[o]);return i}return i}function ic(r,i,o,u){i=r.memoizedState,o=o(u,i),o=o==null?i:V({},i,o),r.memoizedState=o,r.lanes===0&&(r.updateQueue.baseState=o)}var ha={isMounted:function(r){return(r=r._reactInternals)?Cr(r)===r:!1},enqueueSetState:function(r,i,o){r=r._reactInternals;var u=ot(),d=Jn(r),h=In(u,d);h.payload=i,o!=null&&(h.callback=o),i=Gn(r,h,d),i!==null&&(Xt(i,r,d,u),ia(i,r,d))},enqueueReplaceState:function(r,i,o){r=r._reactInternals;var u=ot(),d=Jn(r),h=In(u,d);h.tag=1,h.payload=i,o!=null&&(h.callback=o),i=Gn(r,h,d),i!==null&&(Xt(i,r,d,u),ia(i,r,d))},enqueueForceUpdate:function(r,i){r=r._reactInternals;var o=ot(),u=Jn(r),d=In(o,u);d.tag=2,i!=null&&(d.callback=i),i=Gn(r,d,u),i!==null&&(Xt(i,r,u,o),ia(i,r,u))}};function rm(r,i,o,u,d,h,m){return r=r.stateNode,typeof r.shouldComponentUpdate=="function"?r.shouldComponentUpdate(u,h,m):i.prototype&&i.prototype.isPureReactComponent?!ms(o,u)||!ms(d,h):!0}function im(r,i,o){var u=!1,d=$n,h=i.contextType;return typeof h=="object"&&h!==null?h=bt(h):(d=ft(i)?Ir:Ze.current,u=i.contextTypes,h=(u=u!=null)?_i(r,d):$n),i=new i(o,h),r.memoizedState=i.state!==null&&i.state!==void 0?i.state:null,i.updater=ha,r.stateNode=i,i._reactInternals=r,u&&(r=r.stateNode,r.__reactInternalMemoizedUnmaskedChildContext=d,r.__reactInternalMemoizedMaskedChildContext=h),i}function sm(r,i,o,u){r=i.state,typeof i.componentWillReceiveProps=="function"&&i.componentWillReceiveProps(o,u),typeof i.UNSAFE_componentWillReceiveProps=="function"&&i.UNSAFE_componentWillReceiveProps(o,u),i.state!==r&&ha.enqueueReplaceState(i,i.state,null)}function sc(r,i,o,u){var d=r.stateNode;d.props=o,d.state=r.memoizedState,d.refs={},$u(r);var h=i.contextType;typeof h=="object"&&h!==null?d.context=bt(h):(h=ft(i)?Ir:Ze.current,d.context=_i(r,h)),d.state=r.memoizedState,h=i.getDerivedStateFromProps,typeof h=="function"&&(ic(r,i,h,o),d.state=r.memoizedState),typeof i.getDerivedStateFromProps=="function"||typeof d.getSnapshotBeforeUpdate=="function"||typeof d.UNSAFE_componentWillMount!="function"&&typeof d.componentWillMount!="function"||(i=d.state,typeof d.componentWillMount=="function"&&d.componentWillMount(),typeof d.UNSAFE_componentWillMount=="function"&&d.UNSAFE_componentWillMount(),i!==d.state&&ha.enqueueReplaceState(d,d.state,null),sa(r,o,d,u),d.state=r.memoizedState),typeof d.componentDidMount=="function"&&(r.flags|=4194308)}function Ii(r,i){try{var o="",u=i;do o+=oe(u),u=u.return;while(u);var d=o}catch(h){d=`
Error generating stack: `+h.message+`
`+h.stack}return{value:r,source:i,stack:d,digest:null}}function oc(r,i,o){return{value:r,source:null,stack:o??null,digest:i??null}}function ac(r,i){try{console.error(i.value)}catch(o){setTimeout(function(){throw o})}}var iw=typeof WeakMap=="function"?WeakMap:Map;function om(r,i,o){o=In(-1,o),o.tag=3,o.payload={element:null};var u=i.value;return o.callback=function(){va||(va=!0,Ec=u),ac(r,i)},o}function am(r,i,o){o=In(-1,o),o.tag=3;var u=r.type.getDerivedStateFromError;if(typeof u=="function"){var d=i.value;o.payload=function(){return u(d)},o.callback=function(){ac(r,i)}}var h=r.stateNode;return h!==null&&typeof h.componentDidCatch=="function"&&(o.callback=function(){ac(r,i),typeof u!="function"&&(Yn===null?Yn=new Set([this]):Yn.add(this));var m=i.stack;this.componentDidCatch(i.value,{componentStack:m!==null?m:""})}),o}function lm(r,i,o){var u=r.pingCache;if(u===null){u=r.pingCache=new iw;var d=new Set;u.set(i,d)}else d=u.get(i),d===void 0&&(d=new Set,u.set(i,d));d.has(o)||(d.add(o),r=yw.bind(null,r,i,o),i.then(r,r))}function um(r){do{var i;if((i=r.tag===13)&&(i=r.memoizedState,i=i!==null?i.dehydrated!==null:!0),i)return r;r=r.return}while(r!==null);return null}function cm(r,i,o,u,d){return(r.mode&1)===0?(r===i?r.flags|=65536:(r.flags|=128,o.flags|=131072,o.flags&=-52805,o.tag===1&&(o.alternate===null?o.tag=17:(i=In(-1,1),i.tag=2,Gn(o,i,1))),o.lanes|=1),r):(r.flags|=65536,r.lanes=d,r)}var sw=ee.ReactCurrentOwner,pt=!1;function st(r,i,o,u){i.child=r===null?Ap(i,null,o,u):ki(i,r.child,o,u)}function dm(r,i,o,u,d){o=o.render;var h=i.ref;return Ci(i,d),u=Ju(r,i,o,u,h,d),o=Zu(),r!==null&&!pt?(i.updateQueue=r.updateQueue,i.flags&=-2053,r.lanes&=~d,Tn(r,i,d)):(Ie&&o&&Du(i),i.flags|=1,st(r,i,u,d),i.child)}function hm(r,i,o,u,d){if(r===null){var h=o.type;return typeof h=="function"&&!Pc(h)&&h.defaultProps===void 0&&o.compare===null&&o.defaultProps===void 0?(i.tag=15,i.type=h,fm(r,i,h,u,d)):(r=Ia(o.type,null,u,i,i.mode,d),r.ref=i.ref,r.return=i,i.child=r)}if(h=r.child,(r.lanes&d)===0){var m=h.memoizedProps;if(o=o.compare,o=o!==null?o:ms,o(m,u)&&r.ref===i.ref)return Tn(r,i,d)}return i.flags|=1,r=er(h,u),r.ref=i.ref,r.return=i,i.child=r}function fm(r,i,o,u,d){if(r!==null){var h=r.memoizedProps;if(ms(h,u)&&r.ref===i.ref)if(pt=!1,i.pendingProps=u=h,(r.lanes&d)!==0)(r.flags&131072)!==0&&(pt=!0);else return i.lanes=r.lanes,Tn(r,i,d)}return lc(r,i,o,u,d)}function pm(r,i,o){var u=i.pendingProps,d=u.children,h=r!==null?r.memoizedState:null;if(u.mode==="hidden")if((i.mode&1)===0)i.memoizedState={baseLanes:0,cachePool:null,transitions:null},ve(Ri,Nt),Nt|=o;else{if((o&1073741824)===0)return r=h!==null?h.baseLanes|o:o,i.lanes=i.childLanes=1073741824,i.memoizedState={baseLanes:r,cachePool:null,transitions:null},i.updateQueue=null,ve(Ri,Nt),Nt|=r,null;i.memoizedState={baseLanes:0,cachePool:null,transitions:null},u=h!==null?h.baseLanes:o,ve(Ri,Nt),Nt|=u}else h!==null?(u=h.baseLanes|o,i.memoizedState=null):u=o,ve(Ri,Nt),Nt|=u;return st(r,i,d,o),i.child}function mm(r,i){var o=i.ref;(r===null&&o!==null||r!==null&&r.ref!==o)&&(i.flags|=512,i.flags|=2097152)}function lc(r,i,o,u,d){var h=ft(o)?Ir:Ze.current;return h=_i(i,h),Ci(i,d),o=Ju(r,i,o,u,h,d),u=Zu(),r!==null&&!pt?(i.updateQueue=r.updateQueue,i.flags&=-2053,r.lanes&=~d,Tn(r,i,d)):(Ie&&u&&Du(i),i.flags|=1,st(r,i,o,d),i.child)}function gm(r,i,o,u,d){if(ft(o)){var h=!0;Yo(i)}else h=!1;if(Ci(i,d),i.stateNode===null)pa(r,i),im(i,o,u),sc(i,o,u,d),u=!0;else if(r===null){var m=i.stateNode,_=i.memoizedProps;m.props=_;var k=m.context,T=o.contextType;typeof T=="object"&&T!==null?T=bt(T):(T=ft(o)?Ir:Ze.current,T=_i(i,T));var x=o.getDerivedStateFromProps,O=typeof x=="function"||typeof m.getSnapshotBeforeUpdate=="function";O||typeof m.UNSAFE_componentWillReceiveProps!="function"&&typeof m.componentWillReceiveProps!="function"||(_!==u||k!==T)&&sm(i,m,u,T),Kn=!1;var P=i.memoizedState;m.state=P,sa(i,u,m,d),k=i.memoizedState,_!==u||P!==k||ht.current||Kn?(typeof x=="function"&&(ic(i,o,x,u),k=i.memoizedState),(_=Kn||rm(i,o,_,u,P,k,T))?(O||typeof m.UNSAFE_componentWillMount!="function"&&typeof m.componentWillMount!="function"||(typeof m.componentWillMount=="function"&&m.componentWillMount(),typeof m.UNSAFE_componentWillMount=="function"&&m.UNSAFE_componentWillMount()),typeof m.componentDidMount=="function"&&(i.flags|=4194308)):(typeof m.componentDidMount=="function"&&(i.flags|=4194308),i.memoizedProps=u,i.memoizedState=k),m.props=u,m.state=k,m.context=T,u=_):(typeof m.componentDidMount=="function"&&(i.flags|=4194308),u=!1)}else{m=i.stateNode,Op(r,i),_=i.memoizedProps,T=i.type===i.elementType?_:Gt(i.type,_),m.props=T,O=i.pendingProps,P=m.context,k=o.contextType,typeof k=="object"&&k!==null?k=bt(k):(k=ft(o)?Ir:Ze.current,k=_i(i,k));var F=o.getDerivedStateFromProps;(x=typeof F=="function"||typeof m.getSnapshotBeforeUpdate=="function")||typeof m.UNSAFE_componentWillReceiveProps!="function"&&typeof m.componentWillReceiveProps!="function"||(_!==O||P!==k)&&sm(i,m,u,k),Kn=!1,P=i.memoizedState,m.state=P,sa(i,u,m,d);var j=i.memoizedState;_!==O||P!==j||ht.current||Kn?(typeof F=="function"&&(ic(i,o,F,u),j=i.memoizedState),(T=Kn||rm(i,o,T,u,P,j,k)||!1)?(x||typeof m.UNSAFE_componentWillUpdate!="function"&&typeof m.componentWillUpdate!="function"||(typeof m.componentWillUpdate=="function"&&m.componentWillUpdate(u,j,k),typeof m.UNSAFE_componentWillUpdate=="function"&&m.UNSAFE_componentWillUpdate(u,j,k)),typeof m.componentDidUpdate=="function"&&(i.flags|=4),typeof m.getSnapshotBeforeUpdate=="function"&&(i.flags|=1024)):(typeof m.componentDidUpdate!="function"||_===r.memoizedProps&&P===r.memoizedState||(i.flags|=4),typeof m.getSnapshotBeforeUpdate!="function"||_===r.memoizedProps&&P===r.memoizedState||(i.flags|=1024),i.memoizedProps=u,i.memoizedState=j),m.props=u,m.state=j,m.context=k,u=T):(typeof m.componentDidUpdate!="function"||_===r.memoizedProps&&P===r.memoizedState||(i.flags|=4),typeof m.getSnapshotBeforeUpdate!="function"||_===r.memoizedProps&&P===r.memoizedState||(i.flags|=1024),u=!1)}return uc(r,i,o,u,h,d)}function uc(r,i,o,u,d,h){mm(r,i);var m=(i.flags&128)!==0;if(!u&&!m)return d&&kp(i,o,!1),Tn(r,i,h);u=i.stateNode,sw.current=i;var _=m&&typeof o.getDerivedStateFromError!="function"?null:u.render();return i.flags|=1,r!==null&&m?(i.child=ki(i,r.child,null,h),i.child=ki(i,null,_,h)):st(r,i,_,h),i.memoizedState=u.state,d&&kp(i,o,!0),i.child}function _m(r){var i=r.stateNode;i.pendingContext?vp(r,i.pendingContext,i.pendingContext!==i.context):i.context&&vp(r,i.context,!1),qu(r,i.containerInfo)}function ym(r,i,o,u,d){return wi(),zu(d),i.flags|=256,st(r,i,o,u),i.child}var cc={dehydrated:null,treeContext:null,retryLane:0};function dc(r){return{baseLanes:r,cachePool:null,transitions:null}}function vm(r,i,o){var u=i.pendingProps,d=Ne.current,h=!1,m=(i.flags&128)!==0,_;if((_=m)||(_=r!==null&&r.memoizedState===null?!1:(d&2)!==0),_?(h=!0,i.flags&=-129):(r===null||r.memoizedState!==null)&&(d|=1),ve(Ne,d&1),r===null)return Uu(i),r=i.memoizedState,r!==null&&(r=r.dehydrated,r!==null)?((i.mode&1)===0?i.lanes=1:r.data==="$!"?i.lanes=8:i.lanes=1073741824,null):(m=u.children,r=u.fallback,h?(u=i.mode,h=i.child,m={mode:"hidden",children:m},(u&1)===0&&h!==null?(h.childLanes=0,h.pendingProps=m):h=Ta(m,u,0,null),r=Dr(r,u,o,null),h.return=i,r.return=i,h.sibling=r,i.child=h,i.child.memoizedState=dc(o),i.memoizedState=cc,r):hc(i,m));if(d=r.memoizedState,d!==null&&(_=d.dehydrated,_!==null))return ow(r,i,m,u,_,d,o);if(h){h=u.fallback,m=i.mode,d=r.child,_=d.sibling;var k={mode:"hidden",children:u.children};return(m&1)===0&&i.child!==d?(u=i.child,u.childLanes=0,u.pendingProps=k,i.deletions=null):(u=er(d,k),u.subtreeFlags=d.subtreeFlags&14680064),_!==null?h=er(_,h):(h=Dr(h,m,o,null),h.flags|=2),h.return=i,u.return=i,u.sibling=h,i.child=u,u=h,h=i.child,m=r.child.memoizedState,m=m===null?dc(o):{baseLanes:m.baseLanes|o,cachePool:null,transitions:m.transitions},h.memoizedState=m,h.childLanes=r.childLanes&~o,i.memoizedState=cc,u}return h=r.child,r=h.sibling,u=er(h,{mode:"visible",children:u.children}),(i.mode&1)===0&&(u.lanes=o),u.return=i,u.sibling=null,r!==null&&(o=i.deletions,o===null?(i.deletions=[r],i.flags|=16):o.push(r)),i.child=u,i.memoizedState=null,u}function hc(r,i){return i=Ta({mode:"visible",children:i},r.mode,0,null),i.return=r,r.child=i}function fa(r,i,o,u){return u!==null&&zu(u),ki(i,r.child,null,o),r=hc(i,i.pendingProps.children),r.flags|=2,i.memoizedState=null,r}function ow(r,i,o,u,d,h,m){if(o)return i.flags&256?(i.flags&=-257,u=oc(Error(n(422))),fa(r,i,m,u)):i.memoizedState!==null?(i.child=r.child,i.flags|=128,null):(h=u.fallback,d=i.mode,u=Ta({mode:"visible",children:u.children},d,0,null),h=Dr(h,d,m,null),h.flags|=2,u.return=i,h.return=i,u.sibling=h,i.child=u,(i.mode&1)!==0&&ki(i,r.child,null,m),i.child.memoizedState=dc(m),i.memoizedState=cc,h);if((i.mode&1)===0)return fa(r,i,m,null);if(d.data==="$!"){if(u=d.nextSibling&&d.nextSibling.dataset,u)var _=u.dgst;return u=_,h=Error(n(419)),u=oc(h,u,void 0),fa(r,i,m,u)}if(_=(m&r.childLanes)!==0,pt||_){if(u=$e,u!==null){switch(m&-m){case 4:d=2;break;case 16:d=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:d=32;break;case 536870912:d=268435456;break;default:d=0}d=(d&(u.suspendedLanes|m))!==0?0:d,d!==0&&d!==h.retryLane&&(h.retryLane=d,Sn(r,d),Xt(u,r,d,-1))}return Nc(),u=oc(Error(n(421))),fa(r,i,m,u)}return d.data==="$?"?(i.flags|=128,i.child=r.child,i=vw.bind(null,r),d._reactRetry=i,null):(r=h.treeContext,Rt=Hn(d.nextSibling),Tt=i,Ie=!0,Kt=null,r!==null&&(Ot[Mt++]=En,Ot[Mt++]=Cn,Ot[Mt++]=Tr,En=r.id,Cn=r.overflow,Tr=i),i=hc(i,u.children),i.flags|=4096,i)}function wm(r,i,o){r.lanes|=i;var u=r.alternate;u!==null&&(u.lanes|=i),Hu(r.return,i,o)}function fc(r,i,o,u,d){var h=r.memoizedState;h===null?r.memoizedState={isBackwards:i,rendering:null,renderingStartTime:0,last:u,tail:o,tailMode:d}:(h.isBackwards=i,h.rendering=null,h.renderingStartTime=0,h.last=u,h.tail=o,h.tailMode=d)}function km(r,i,o){var u=i.pendingProps,d=u.revealOrder,h=u.tail;if(st(r,i,u.children,o),u=Ne.current,(u&2)!==0)u=u&1|2,i.flags|=128;else{if(r!==null&&(r.flags&128)!==0)e:for(r=i.child;r!==null;){if(r.tag===13)r.memoizedState!==null&&wm(r,o,i);else if(r.tag===19)wm(r,o,i);else if(r.child!==null){r.child.return=r,r=r.child;continue}if(r===i)break e;for(;r.sibling===null;){if(r.return===null||r.return===i)break e;r=r.return}r.sibling.return=r.return,r=r.sibling}u&=1}if(ve(Ne,u),(i.mode&1)===0)i.memoizedState=null;else switch(d){case"forwards":for(o=i.child,d=null;o!==null;)r=o.alternate,r!==null&&oa(r)===null&&(d=o),o=o.sibling;o=d,o===null?(d=i.child,i.child=null):(d=o.sibling,o.sibling=null),fc(i,!1,d,o,h);break;case"backwards":for(o=null,d=i.child,i.child=null;d!==null;){if(r=d.alternate,r!==null&&oa(r)===null){i.child=d;break}r=d.sibling,d.sibling=o,o=d,d=r}fc(i,!0,o,null,h);break;case"together":fc(i,!1,null,null,void 0);break;default:i.memoizedState=null}return i.child}function pa(r,i){(i.mode&1)===0&&r!==null&&(r.alternate=null,i.alternate=null,i.flags|=2)}function Tn(r,i,o){if(r!==null&&(i.dependencies=r.dependencies),xr|=i.lanes,(o&i.childLanes)===0)return null;if(r!==null&&i.child!==r.child)throw Error(n(153));if(i.child!==null){for(r=i.child,o=er(r,r.pendingProps),i.child=o,o.return=i;r.sibling!==null;)r=r.sibling,o=o.sibling=er(r,r.pendingProps),o.return=i;o.sibling=null}return i.child}function aw(r,i,o){switch(i.tag){case 3:_m(i),wi();break;case 5:Dp(i);break;case 1:ft(i.type)&&Yo(i);break;case 4:qu(i,i.stateNode.containerInfo);break;case 10:var u=i.type._context,d=i.memoizedProps.value;ve(na,u._currentValue),u._currentValue=d;break;case 13:if(u=i.memoizedState,u!==null)return u.dehydrated!==null?(ve(Ne,Ne.current&1),i.flags|=128,null):(o&i.child.childLanes)!==0?vm(r,i,o):(ve(Ne,Ne.current&1),r=Tn(r,i,o),r!==null?r.sibling:null);ve(Ne,Ne.current&1);break;case 19:if(u=(o&i.childLanes)!==0,(r.flags&128)!==0){if(u)return km(r,i,o);i.flags|=128}if(d=i.memoizedState,d!==null&&(d.rendering=null,d.tail=null,d.lastEffect=null),ve(Ne,Ne.current),u)break;return null;case 22:case 23:return i.lanes=0,pm(r,i,o)}return Tn(r,i,o)}var Em,pc,Cm,Sm;Em=function(r,i){for(var o=i.child;o!==null;){if(o.tag===5||o.tag===6)r.appendChild(o.stateNode);else if(o.tag!==4&&o.child!==null){o.child.return=o,o=o.child;continue}if(o===i)break;for(;o.sibling===null;){if(o.return===null||o.return===i)return;o=o.return}o.sibling.return=o.return,o=o.sibling}},pc=function(){},Cm=function(r,i,o,u){var d=r.memoizedProps;if(d!==u){r=i.stateNode,Pr(cn.current);var h=null;switch(o){case"input":d=Hl(r,d),u=Hl(r,u),h=[];break;case"select":d=V({},d,{value:void 0}),u=V({},u,{value:void 0}),h=[];break;case"textarea":d=ql(r,d),u=ql(r,u),h=[];break;default:typeof d.onClick!="function"&&typeof u.onClick=="function"&&(r.onclick=Ko)}Gl(o,u);var m;o=null;for(T in d)if(!u.hasOwnProperty(T)&&d.hasOwnProperty(T)&&d[T]!=null)if(T==="style"){var _=d[T];for(m in _)_.hasOwnProperty(m)&&(o||(o={}),o[m]="")}else T!=="dangerouslySetInnerHTML"&&T!=="children"&&T!=="suppressContentEditableWarning"&&T!=="suppressHydrationWarning"&&T!=="autoFocus"&&(a.hasOwnProperty(T)?h||(h=[]):(h=h||[]).push(T,null));for(T in u){var k=u[T];if(_=d!=null?d[T]:void 0,u.hasOwnProperty(T)&&k!==_&&(k!=null||_!=null))if(T==="style")if(_){for(m in _)!_.hasOwnProperty(m)||k&&k.hasOwnProperty(m)||(o||(o={}),o[m]="");for(m in k)k.hasOwnProperty(m)&&_[m]!==k[m]&&(o||(o={}),o[m]=k[m])}else o||(h||(h=[]),h.push(T,o)),o=k;else T==="dangerouslySetInnerHTML"?(k=k?k.__html:void 0,_=_?_.__html:void 0,k!=null&&_!==k&&(h=h||[]).push(T,k)):T==="children"?typeof k!="string"&&typeof k!="number"||(h=h||[]).push(T,""+k):T!=="suppressContentEditableWarning"&&T!=="suppressHydrationWarning"&&(a.hasOwnProperty(T)?(k!=null&&T==="onScroll"&&Ee("scroll",r),h||_===k||(h=[])):(h=h||[]).push(T,k))}o&&(h=h||[]).push("style",o);var T=h;(i.updateQueue=T)&&(i.flags|=4)}},Sm=function(r,i,o,u){o!==u&&(i.flags|=4)};function As(r,i){if(!Ie)switch(r.tailMode){case"hidden":i=r.tail;for(var o=null;i!==null;)i.alternate!==null&&(o=i),i=i.sibling;o===null?r.tail=null:o.sibling=null;break;case"collapsed":o=r.tail;for(var u=null;o!==null;)o.alternate!==null&&(u=o),o=o.sibling;u===null?i||r.tail===null?r.tail=null:r.tail.sibling=null:u.sibling=null}}function tt(r){var i=r.alternate!==null&&r.alternate.child===r.child,o=0,u=0;if(i)for(var d=r.child;d!==null;)o|=d.lanes|d.childLanes,u|=d.subtreeFlags&14680064,u|=d.flags&14680064,d.return=r,d=d.sibling;else for(d=r.child;d!==null;)o|=d.lanes|d.childLanes,u|=d.subtreeFlags,u|=d.flags,d.return=r,d=d.sibling;return r.subtreeFlags|=u,r.childLanes=o,i}function lw(r,i,o){var u=i.pendingProps;switch(Lu(i),i.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return tt(i),null;case 1:return ft(i.type)&&Qo(),tt(i),null;case 3:return u=i.stateNode,Si(),Ce(ht),Ce(Ze),Qu(),u.pendingContext&&(u.context=u.pendingContext,u.pendingContext=null),(r===null||r.child===null)&&(ea(i)?i.flags|=4:r===null||r.memoizedState.isDehydrated&&(i.flags&256)===0||(i.flags|=1024,Kt!==null&&(Ic(Kt),Kt=null))),pc(r,i),tt(i),null;case 5:Ku(i);var d=Pr(Is.current);if(o=i.type,r!==null&&i.stateNode!=null)Cm(r,i,o,u,d),r.ref!==i.ref&&(i.flags|=512,i.flags|=2097152);else{if(!u){if(i.stateNode===null)throw Error(n(166));return tt(i),null}if(r=Pr(cn.current),ea(i)){u=i.stateNode,o=i.type;var h=i.memoizedProps;switch(u[un]=i,u[ws]=h,r=(i.mode&1)!==0,o){case"dialog":Ee("cancel",u),Ee("close",u);break;case"iframe":case"object":case"embed":Ee("load",u);break;case"video":case"audio":for(d=0;d<_s.length;d++)Ee(_s[d],u);break;case"source":Ee("error",u);break;case"img":case"image":case"link":Ee("error",u),Ee("load",u);break;case"details":Ee("toggle",u);break;case"input":rf(u,h),Ee("invalid",u);break;case"select":u._wrapperState={wasMultiple:!!h.multiple},Ee("invalid",u);break;case"textarea":af(u,h),Ee("invalid",u)}Gl(o,h),d=null;for(var m in h)if(h.hasOwnProperty(m)){var _=h[m];m==="children"?typeof _=="string"?u.textContent!==_&&(h.suppressHydrationWarning!==!0&&qo(u.textContent,_,r),d=["children",_]):typeof _=="number"&&u.textContent!==""+_&&(h.suppressHydrationWarning!==!0&&qo(u.textContent,_,r),d=["children",""+_]):a.hasOwnProperty(m)&&_!=null&&m==="onScroll"&&Ee("scroll",u)}switch(o){case"input":Co(u),of(u,h,!0);break;case"textarea":Co(u),uf(u);break;case"select":case"option":break;default:typeof h.onClick=="function"&&(u.onclick=Ko)}u=d,i.updateQueue=u,u!==null&&(i.flags|=4)}else{m=d.nodeType===9?d:d.ownerDocument,r==="http://www.w3.org/1999/xhtml"&&(r=cf(o)),r==="http://www.w3.org/1999/xhtml"?o==="script"?(r=m.createElement("div"),r.innerHTML="<script><\/script>",r=r.removeChild(r.firstChild)):typeof u.is=="string"?r=m.createElement(o,{is:u.is}):(r=m.createElement(o),o==="select"&&(m=r,u.multiple?m.multiple=!0:u.size&&(m.size=u.size))):r=m.createElementNS(r,o),r[un]=i,r[ws]=u,Em(r,i,!1,!1),i.stateNode=r;e:{switch(m=Ql(o,u),o){case"dialog":Ee("cancel",r),Ee("close",r),d=u;break;case"iframe":case"object":case"embed":Ee("load",r),d=u;break;case"video":case"audio":for(d=0;d<_s.length;d++)Ee(_s[d],r);d=u;break;case"source":Ee("error",r),d=u;break;case"img":case"image":case"link":Ee("error",r),Ee("load",r),d=u;break;case"details":Ee("toggle",r),d=u;break;case"input":rf(r,u),d=Hl(r,u),Ee("invalid",r);break;case"option":d=u;break;case"select":r._wrapperState={wasMultiple:!!u.multiple},d=V({},u,{value:void 0}),Ee("invalid",r);break;case"textarea":af(r,u),d=ql(r,u),Ee("invalid",r);break;default:d=u}Gl(o,d),_=d;for(h in _)if(_.hasOwnProperty(h)){var k=_[h];h==="style"?ff(r,k):h==="dangerouslySetInnerHTML"?(k=k?k.__html:void 0,k!=null&&df(r,k)):h==="children"?typeof k=="string"?(o!=="textarea"||k!=="")&&Ji(r,k):typeof k=="number"&&Ji(r,""+k):h!=="suppressContentEditableWarning"&&h!=="suppressHydrationWarning"&&h!=="autoFocus"&&(a.hasOwnProperty(h)?k!=null&&h==="onScroll"&&Ee("scroll",r):k!=null&&ie(r,h,k,m))}switch(o){case"input":Co(r),of(r,u,!1);break;case"textarea":Co(r),uf(r);break;case"option":u.value!=null&&r.setAttribute("value",""+pe(u.value));break;case"select":r.multiple=!!u.multiple,h=u.value,h!=null?si(r,!!u.multiple,h,!1):u.defaultValue!=null&&si(r,!!u.multiple,u.defaultValue,!0);break;default:typeof d.onClick=="function"&&(r.onclick=Ko)}switch(o){case"button":case"input":case"select":case"textarea":u=!!u.autoFocus;break e;case"img":u=!0;break e;default:u=!1}}u&&(i.flags|=4)}i.ref!==null&&(i.flags|=512,i.flags|=2097152)}return tt(i),null;case 6:if(r&&i.stateNode!=null)Sm(r,i,r.memoizedProps,u);else{if(typeof u!="string"&&i.stateNode===null)throw Error(n(166));if(o=Pr(Is.current),Pr(cn.current),ea(i)){if(u=i.stateNode,o=i.memoizedProps,u[un]=i,(h=u.nodeValue!==o)&&(r=Tt,r!==null))switch(r.tag){case 3:qo(u.nodeValue,o,(r.mode&1)!==0);break;case 5:r.memoizedProps.suppressHydrationWarning!==!0&&qo(u.nodeValue,o,(r.mode&1)!==0)}h&&(i.flags|=4)}else u=(o.nodeType===9?o:o.ownerDocument).createTextNode(u),u[un]=i,i.stateNode=u}return tt(i),null;case 13:if(Ce(Ne),u=i.memoizedState,r===null||r.memoizedState!==null&&r.memoizedState.dehydrated!==null){if(Ie&&Rt!==null&&(i.mode&1)!==0&&(i.flags&128)===0)Rp(),wi(),i.flags|=98560,h=!1;else if(h=ea(i),u!==null&&u.dehydrated!==null){if(r===null){if(!h)throw Error(n(318));if(h=i.memoizedState,h=h!==null?h.dehydrated:null,!h)throw Error(n(317));h[un]=i}else wi(),(i.flags&128)===0&&(i.memoizedState=null),i.flags|=4;tt(i),h=!1}else Kt!==null&&(Ic(Kt),Kt=null),h=!0;if(!h)return i.flags&65536?i:null}return(i.flags&128)!==0?(i.lanes=o,i):(u=u!==null,u!==(r!==null&&r.memoizedState!==null)&&u&&(i.child.flags|=8192,(i.mode&1)!==0&&(r===null||(Ne.current&1)!==0?Ve===0&&(Ve=3):Nc())),i.updateQueue!==null&&(i.flags|=4),tt(i),null);case 4:return Si(),pc(r,i),r===null&&ys(i.stateNode.containerInfo),tt(i),null;case 10:return ju(i.type._context),tt(i),null;case 17:return ft(i.type)&&Qo(),tt(i),null;case 19:if(Ce(Ne),h=i.memoizedState,h===null)return tt(i),null;if(u=(i.flags&128)!==0,m=h.rendering,m===null)if(u)As(h,!1);else{if(Ve!==0||r!==null&&(r.flags&128)!==0)for(r=i.child;r!==null;){if(m=oa(r),m!==null){for(i.flags|=128,As(h,!1),u=m.updateQueue,u!==null&&(i.updateQueue=u,i.flags|=4),i.subtreeFlags=0,u=o,o=i.child;o!==null;)h=o,r=u,h.flags&=14680066,m=h.alternate,m===null?(h.childLanes=0,h.lanes=r,h.child=null,h.subtreeFlags=0,h.memoizedProps=null,h.memoizedState=null,h.updateQueue=null,h.dependencies=null,h.stateNode=null):(h.childLanes=m.childLanes,h.lanes=m.lanes,h.child=m.child,h.subtreeFlags=0,h.deletions=null,h.memoizedProps=m.memoizedProps,h.memoizedState=m.memoizedState,h.updateQueue=m.updateQueue,h.type=m.type,r=m.dependencies,h.dependencies=r===null?null:{lanes:r.lanes,firstContext:r.firstContext}),o=o.sibling;return ve(Ne,Ne.current&1|2),i.child}r=r.sibling}h.tail!==null&&De()>Ni&&(i.flags|=128,u=!0,As(h,!1),i.lanes=4194304)}else{if(!u)if(r=oa(m),r!==null){if(i.flags|=128,u=!0,o=r.updateQueue,o!==null&&(i.updateQueue=o,i.flags|=4),As(h,!0),h.tail===null&&h.tailMode==="hidden"&&!m.alternate&&!Ie)return tt(i),null}else 2*De()-h.renderingStartTime>Ni&&o!==1073741824&&(i.flags|=128,u=!0,As(h,!1),i.lanes=4194304);h.isBackwards?(m.sibling=i.child,i.child=m):(o=h.last,o!==null?o.sibling=m:i.child=m,h.last=m)}return h.tail!==null?(i=h.tail,h.rendering=i,h.tail=i.sibling,h.renderingStartTime=De(),i.sibling=null,o=Ne.current,ve(Ne,u?o&1|2:o&1),i):(tt(i),null);case 22:case 23:return Rc(),u=i.memoizedState!==null,r!==null&&r.memoizedState!==null!==u&&(i.flags|=8192),u&&(i.mode&1)!==0?(Nt&1073741824)!==0&&(tt(i),i.subtreeFlags&6&&(i.flags|=8192)):tt(i),null;case 24:return null;case 25:return null}throw Error(n(156,i.tag))}function uw(r,i){switch(Lu(i),i.tag){case 1:return ft(i.type)&&Qo(),r=i.flags,r&65536?(i.flags=r&-65537|128,i):null;case 3:return Si(),Ce(ht),Ce(Ze),Qu(),r=i.flags,(r&65536)!==0&&(r&128)===0?(i.flags=r&-65537|128,i):null;case 5:return Ku(i),null;case 13:if(Ce(Ne),r=i.memoizedState,r!==null&&r.dehydrated!==null){if(i.alternate===null)throw Error(n(340));wi()}return r=i.flags,r&65536?(i.flags=r&-65537|128,i):null;case 19:return Ce(Ne),null;case 4:return Si(),null;case 10:return ju(i.type._context),null;case 22:case 23:return Rc(),null;case 24:return null;default:return null}}var ma=!1,nt=!1,cw=typeof WeakSet=="function"?WeakSet:Set,B=null;function Ti(r,i){var o=r.ref;if(o!==null)if(typeof o=="function")try{o(null)}catch(u){Oe(r,i,u)}else o.current=null}function mc(r,i,o){try{o()}catch(u){Oe(r,i,u)}}var Im=!1;function dw(r,i){if(Ru=Do,r=rp(),vu(r)){if("selectionStart"in r)var o={start:r.selectionStart,end:r.selectionEnd};else e:{o=(o=r.ownerDocument)&&o.defaultView||window;var u=o.getSelection&&o.getSelection();if(u&&u.rangeCount!==0){o=u.anchorNode;var d=u.anchorOffset,h=u.focusNode;u=u.focusOffset;try{o.nodeType,h.nodeType}catch{o=null;break e}var m=0,_=-1,k=-1,T=0,x=0,O=r,P=null;t:for(;;){for(var F;O!==o||d!==0&&O.nodeType!==3||(_=m+d),O!==h||u!==0&&O.nodeType!==3||(k=m+u),O.nodeType===3&&(m+=O.nodeValue.length),(F=O.firstChild)!==null;)P=O,O=F;for(;;){if(O===r)break t;if(P===o&&++T===d&&(_=m),P===h&&++x===u&&(k=m),(F=O.nextSibling)!==null)break;O=P,P=O.parentNode}O=F}o=_===-1||k===-1?null:{start:_,end:k}}else o=null}o=o||{start:0,end:0}}else o=null;for(Nu={focusedElem:r,selectionRange:o},Do=!1,B=i;B!==null;)if(i=B,r=i.child,(i.subtreeFlags&1028)!==0&&r!==null)r.return=i,B=r;else for(;B!==null;){i=B;try{var j=i.alternate;if((i.flags&1024)!==0)switch(i.tag){case 0:case 11:case 15:break;case 1:if(j!==null){var H=j.memoizedProps,Le=j.memoizedState,S=i.stateNode,E=S.getSnapshotBeforeUpdate(i.elementType===i.type?H:Gt(i.type,H),Le);S.__reactInternalSnapshotBeforeUpdate=E}break;case 3:var I=i.stateNode.containerInfo;I.nodeType===1?I.textContent="":I.nodeType===9&&I.documentElement&&I.removeChild(I.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(n(163))}}catch(b){Oe(i,i.return,b)}if(r=i.sibling,r!==null){r.return=i.return,B=r;break}B=i.return}return j=Im,Im=!1,j}function xs(r,i,o){var u=i.updateQueue;if(u=u!==null?u.lastEffect:null,u!==null){var d=u=u.next;do{if((d.tag&r)===r){var h=d.destroy;d.destroy=void 0,h!==void 0&&mc(i,o,h)}d=d.next}while(d!==u)}}function ga(r,i){if(i=i.updateQueue,i=i!==null?i.lastEffect:null,i!==null){var o=i=i.next;do{if((o.tag&r)===r){var u=o.create;o.destroy=u()}o=o.next}while(o!==i)}}function gc(r){var i=r.ref;if(i!==null){var o=r.stateNode;switch(r.tag){case 5:r=o;break;default:r=o}typeof i=="function"?i(r):i.current=r}}function Tm(r){var i=r.alternate;i!==null&&(r.alternate=null,Tm(i)),r.child=null,r.deletions=null,r.sibling=null,r.tag===5&&(i=r.stateNode,i!==null&&(delete i[un],delete i[ws],delete i[Ou],delete i[K0],delete i[G0])),r.stateNode=null,r.return=null,r.dependencies=null,r.memoizedProps=null,r.memoizedState=null,r.pendingProps=null,r.stateNode=null,r.updateQueue=null}function Rm(r){return r.tag===5||r.tag===3||r.tag===4}function Nm(r){e:for(;;){for(;r.sibling===null;){if(r.return===null||Rm(r.return))return null;r=r.return}for(r.sibling.return=r.return,r=r.sibling;r.tag!==5&&r.tag!==6&&r.tag!==18;){if(r.flags&2||r.child===null||r.tag===4)continue e;r.child.return=r,r=r.child}if(!(r.flags&2))return r.stateNode}}function _c(r,i,o){var u=r.tag;if(u===5||u===6)r=r.stateNode,i?o.nodeType===8?o.parentNode.insertBefore(r,i):o.insertBefore(r,i):(o.nodeType===8?(i=o.parentNode,i.insertBefore(r,o)):(i=o,i.appendChild(r)),o=o._reactRootContainer,o!=null||i.onclick!==null||(i.onclick=Ko));else if(u!==4&&(r=r.child,r!==null))for(_c(r,i,o),r=r.sibling;r!==null;)_c(r,i,o),r=r.sibling}function yc(r,i,o){var u=r.tag;if(u===5||u===6)r=r.stateNode,i?o.insertBefore(r,i):o.appendChild(r);else if(u!==4&&(r=r.child,r!==null))for(yc(r,i,o),r=r.sibling;r!==null;)yc(r,i,o),r=r.sibling}var Xe=null,Qt=!1;function Qn(r,i,o){for(o=o.child;o!==null;)Pm(r,i,o),o=o.sibling}function Pm(r,i,o){if(ln&&typeof ln.onCommitFiberUnmount=="function")try{ln.onCommitFiberUnmount(Po,o)}catch{}switch(o.tag){case 5:nt||Ti(o,i);case 6:var u=Xe,d=Qt;Xe=null,Qn(r,i,o),Xe=u,Qt=d,Xe!==null&&(Qt?(r=Xe,o=o.stateNode,r.nodeType===8?r.parentNode.removeChild(o):r.removeChild(o)):Xe.removeChild(o.stateNode));break;case 18:Xe!==null&&(Qt?(r=Xe,o=o.stateNode,r.nodeType===8?xu(r.parentNode,o):r.nodeType===1&&xu(r,o),us(r)):xu(Xe,o.stateNode));break;case 4:u=Xe,d=Qt,Xe=o.stateNode.containerInfo,Qt=!0,Qn(r,i,o),Xe=u,Qt=d;break;case 0:case 11:case 14:case 15:if(!nt&&(u=o.updateQueue,u!==null&&(u=u.lastEffect,u!==null))){d=u=u.next;do{var h=d,m=h.destroy;h=h.tag,m!==void 0&&((h&2)!==0||(h&4)!==0)&&mc(o,i,m),d=d.next}while(d!==u)}Qn(r,i,o);break;case 1:if(!nt&&(Ti(o,i),u=o.stateNode,typeof u.componentWillUnmount=="function"))try{u.props=o.memoizedProps,u.state=o.memoizedState,u.componentWillUnmount()}catch(_){Oe(o,i,_)}Qn(r,i,o);break;case 21:Qn(r,i,o);break;case 22:o.mode&1?(nt=(u=nt)||o.memoizedState!==null,Qn(r,i,o),nt=u):Qn(r,i,o);break;default:Qn(r,i,o)}}function Am(r){var i=r.updateQueue;if(i!==null){r.updateQueue=null;var o=r.stateNode;o===null&&(o=r.stateNode=new cw),i.forEach(function(u){var d=ww.bind(null,r,u);o.has(u)||(o.add(u),u.then(d,d))})}}function Yt(r,i){var o=i.deletions;if(o!==null)for(var u=0;u<o.length;u++){var d=o[u];try{var h=r,m=i,_=m;e:for(;_!==null;){switch(_.tag){case 5:Xe=_.stateNode,Qt=!1;break e;case 3:Xe=_.stateNode.containerInfo,Qt=!0;break e;case 4:Xe=_.stateNode.containerInfo,Qt=!0;break e}_=_.return}if(Xe===null)throw Error(n(160));Pm(h,m,d),Xe=null,Qt=!1;var k=d.alternate;k!==null&&(k.return=null),d.return=null}catch(T){Oe(d,i,T)}}if(i.subtreeFlags&12854)for(i=i.child;i!==null;)xm(i,r),i=i.sibling}function xm(r,i){var o=r.alternate,u=r.flags;switch(r.tag){case 0:case 11:case 14:case 15:if(Yt(i,r),hn(r),u&4){try{xs(3,r,r.return),ga(3,r)}catch(H){Oe(r,r.return,H)}try{xs(5,r,r.return)}catch(H){Oe(r,r.return,H)}}break;case 1:Yt(i,r),hn(r),u&512&&o!==null&&Ti(o,o.return);break;case 5:if(Yt(i,r),hn(r),u&512&&o!==null&&Ti(o,o.return),r.flags&32){var d=r.stateNode;try{Ji(d,"")}catch(H){Oe(r,r.return,H)}}if(u&4&&(d=r.stateNode,d!=null)){var h=r.memoizedProps,m=o!==null?o.memoizedProps:h,_=r.type,k=r.updateQueue;if(r.updateQueue=null,k!==null)try{_==="input"&&h.type==="radio"&&h.name!=null&&sf(d,h),Ql(_,m);var T=Ql(_,h);for(m=0;m<k.length;m+=2){var x=k[m],O=k[m+1];x==="style"?ff(d,O):x==="dangerouslySetInnerHTML"?df(d,O):x==="children"?Ji(d,O):ie(d,x,O,T)}switch(_){case"input":Wl(d,h);break;case"textarea":lf(d,h);break;case"select":var P=d._wrapperState.wasMultiple;d._wrapperState.wasMultiple=!!h.multiple;var F=h.value;F!=null?si(d,!!h.multiple,F,!1):P!==!!h.multiple&&(h.defaultValue!=null?si(d,!!h.multiple,h.defaultValue,!0):si(d,!!h.multiple,h.multiple?[]:"",!1))}d[ws]=h}catch(H){Oe(r,r.return,H)}}break;case 6:if(Yt(i,r),hn(r),u&4){if(r.stateNode===null)throw Error(n(162));d=r.stateNode,h=r.memoizedProps;try{d.nodeValue=h}catch(H){Oe(r,r.return,H)}}break;case 3:if(Yt(i,r),hn(r),u&4&&o!==null&&o.memoizedState.isDehydrated)try{us(i.containerInfo)}catch(H){Oe(r,r.return,H)}break;case 4:Yt(i,r),hn(r);break;case 13:Yt(i,r),hn(r),d=r.child,d.flags&8192&&(h=d.memoizedState!==null,d.stateNode.isHidden=h,!h||d.alternate!==null&&d.alternate.memoizedState!==null||(kc=De())),u&4&&Am(r);break;case 22:if(x=o!==null&&o.memoizedState!==null,r.mode&1?(nt=(T=nt)||x,Yt(i,r),nt=T):Yt(i,r),hn(r),u&8192){if(T=r.memoizedState!==null,(r.stateNode.isHidden=T)&&!x&&(r.mode&1)!==0)for(B=r,x=r.child;x!==null;){for(O=B=x;B!==null;){switch(P=B,F=P.child,P.tag){case 0:case 11:case 14:case 15:xs(4,P,P.return);break;case 1:Ti(P,P.return);var j=P.stateNode;if(typeof j.componentWillUnmount=="function"){u=P,o=P.return;try{i=u,j.props=i.memoizedProps,j.state=i.memoizedState,j.componentWillUnmount()}catch(H){Oe(u,o,H)}}break;case 5:Ti(P,P.return);break;case 22:if(P.memoizedState!==null){bm(O);continue}}F!==null?(F.return=P,B=F):bm(O)}x=x.sibling}e:for(x=null,O=r;;){if(O.tag===5){if(x===null){x=O;try{d=O.stateNode,T?(h=d.style,typeof h.setProperty=="function"?h.setProperty("display","none","important"):h.display="none"):(_=O.stateNode,k=O.memoizedProps.style,m=k!=null&&k.hasOwnProperty("display")?k.display:null,_.style.display=hf("display",m))}catch(H){Oe(r,r.return,H)}}}else if(O.tag===6){if(x===null)try{O.stateNode.nodeValue=T?"":O.memoizedProps}catch(H){Oe(r,r.return,H)}}else if((O.tag!==22&&O.tag!==23||O.memoizedState===null||O===r)&&O.child!==null){O.child.return=O,O=O.child;continue}if(O===r)break e;for(;O.sibling===null;){if(O.return===null||O.return===r)break e;x===O&&(x=null),O=O.return}x===O&&(x=null),O.sibling.return=O.return,O=O.sibling}}break;case 19:Yt(i,r),hn(r),u&4&&Am(r);break;case 21:break;default:Yt(i,r),hn(r)}}function hn(r){var i=r.flags;if(i&2){try{e:{for(var o=r.return;o!==null;){if(Rm(o)){var u=o;break e}o=o.return}throw Error(n(160))}switch(u.tag){case 5:var d=u.stateNode;u.flags&32&&(Ji(d,""),u.flags&=-33);var h=Nm(r);yc(r,h,d);break;case 3:case 4:var m=u.stateNode.containerInfo,_=Nm(r);_c(r,_,m);break;default:throw Error(n(161))}}catch(k){Oe(r,r.return,k)}r.flags&=-3}i&4096&&(r.flags&=-4097)}function hw(r,i,o){B=r,Om(r)}function Om(r,i,o){for(var u=(r.mode&1)!==0;B!==null;){var d=B,h=d.child;if(d.tag===22&&u){var m=d.memoizedState!==null||ma;if(!m){var _=d.alternate,k=_!==null&&_.memoizedState!==null||nt;_=ma;var T=nt;if(ma=m,(nt=k)&&!T)for(B=d;B!==null;)m=B,k=m.child,m.tag===22&&m.memoizedState!==null?Dm(d):k!==null?(k.return=m,B=k):Dm(d);for(;h!==null;)B=h,Om(h),h=h.sibling;B=d,ma=_,nt=T}Mm(r)}else(d.subtreeFlags&8772)!==0&&h!==null?(h.return=d,B=h):Mm(r)}}function Mm(r){for(;B!==null;){var i=B;if((i.flags&8772)!==0){var o=i.alternate;try{if((i.flags&8772)!==0)switch(i.tag){case 0:case 11:case 15:nt||ga(5,i);break;case 1:var u=i.stateNode;if(i.flags&4&&!nt)if(o===null)u.componentDidMount();else{var d=i.elementType===i.type?o.memoizedProps:Gt(i.type,o.memoizedProps);u.componentDidUpdate(d,o.memoizedState,u.__reactInternalSnapshotBeforeUpdate)}var h=i.updateQueue;h!==null&&bp(i,h,u);break;case 3:var m=i.updateQueue;if(m!==null){if(o=null,i.child!==null)switch(i.child.tag){case 5:o=i.child.stateNode;break;case 1:o=i.child.stateNode}bp(i,m,o)}break;case 5:var _=i.stateNode;if(o===null&&i.flags&4){o=_;var k=i.memoizedProps;switch(i.type){case"button":case"input":case"select":case"textarea":k.autoFocus&&o.focus();break;case"img":k.src&&(o.src=k.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(i.memoizedState===null){var T=i.alternate;if(T!==null){var x=T.memoizedState;if(x!==null){var O=x.dehydrated;O!==null&&us(O)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(n(163))}nt||i.flags&512&&gc(i)}catch(P){Oe(i,i.return,P)}}if(i===r){B=null;break}if(o=i.sibling,o!==null){o.return=i.return,B=o;break}B=i.return}}function bm(r){for(;B!==null;){var i=B;if(i===r){B=null;break}var o=i.sibling;if(o!==null){o.return=i.return,B=o;break}B=i.return}}function Dm(r){for(;B!==null;){var i=B;try{switch(i.tag){case 0:case 11:case 15:var o=i.return;try{ga(4,i)}catch(k){Oe(i,o,k)}break;case 1:var u=i.stateNode;if(typeof u.componentDidMount=="function"){var d=i.return;try{u.componentDidMount()}catch(k){Oe(i,d,k)}}var h=i.return;try{gc(i)}catch(k){Oe(i,h,k)}break;case 5:var m=i.return;try{gc(i)}catch(k){Oe(i,m,k)}}}catch(k){Oe(i,i.return,k)}if(i===r){B=null;break}var _=i.sibling;if(_!==null){_.return=i.return,B=_;break}B=i.return}}var fw=Math.ceil,_a=ee.ReactCurrentDispatcher,vc=ee.ReactCurrentOwner,Lt=ee.ReactCurrentBatchConfig,se=0,$e=null,Fe=null,Je=0,Nt=0,Ri=Wn(0),Ve=0,Os=null,xr=0,ya=0,wc=0,Ms=null,mt=null,kc=0,Ni=1/0,Rn=null,va=!1,Ec=null,Yn=null,wa=!1,Xn=null,ka=0,bs=0,Cc=null,Ea=-1,Ca=0;function ot(){return(se&6)!==0?De():Ea!==-1?Ea:Ea=De()}function Jn(r){return(r.mode&1)===0?1:(se&2)!==0&&Je!==0?Je&-Je:Y0.transition!==null?(Ca===0&&(Ca=Nf()),Ca):(r=me,r!==0||(r=window.event,r=r===void 0?16:Ff(r.type)),r)}function Xt(r,i,o,u){if(50<bs)throw bs=0,Cc=null,Error(n(185));is(r,o,u),((se&2)===0||r!==$e)&&(r===$e&&((se&2)===0&&(ya|=o),Ve===4&&Zn(r,Je)),gt(r,u),o===1&&se===0&&(i.mode&1)===0&&(Ni=De()+500,Xo&&qn()))}function gt(r,i){var o=r.callbackNode;Y1(r,i);var u=Oo(r,r===$e?Je:0);if(u===0)o!==null&&If(o),r.callbackNode=null,r.callbackPriority=0;else if(i=u&-u,r.callbackPriority!==i){if(o!=null&&If(o),i===1)r.tag===0?Q0(Fm.bind(null,r)):Ep(Fm.bind(null,r)),$0(function(){(se&6)===0&&qn()}),o=null;else{switch(Pf(u)){case 1:o=nu;break;case 4:o=Tf;break;case 16:o=No;break;case 536870912:o=Rf;break;default:o=No}o=$m(o,Lm.bind(null,r))}r.callbackPriority=i,r.callbackNode=o}}function Lm(r,i){if(Ea=-1,Ca=0,(se&6)!==0)throw Error(n(327));var o=r.callbackNode;if(Pi()&&r.callbackNode!==o)return null;var u=Oo(r,r===$e?Je:0);if(u===0)return null;if((u&30)!==0||(u&r.expiredLanes)!==0||i)i=Sa(r,u);else{i=u;var d=se;se|=2;var h=zm();($e!==r||Je!==i)&&(Rn=null,Ni=De()+500,Mr(r,i));do try{gw();break}catch(_){Um(r,_)}while(!0);Vu(),_a.current=h,se=d,Fe!==null?i=0:($e=null,Je=0,i=Ve)}if(i!==0){if(i===2&&(d=ru(r),d!==0&&(u=d,i=Sc(r,d))),i===1)throw o=Os,Mr(r,0),Zn(r,u),gt(r,De()),o;if(i===6)Zn(r,u);else{if(d=r.current.alternate,(u&30)===0&&!pw(d)&&(i=Sa(r,u),i===2&&(h=ru(r),h!==0&&(u=h,i=Sc(r,h))),i===1))throw o=Os,Mr(r,0),Zn(r,u),gt(r,De()),o;switch(r.finishedWork=d,r.finishedLanes=u,i){case 0:case 1:throw Error(n(345));case 2:br(r,mt,Rn);break;case 3:if(Zn(r,u),(u&130023424)===u&&(i=kc+500-De(),10<i)){if(Oo(r,0)!==0)break;if(d=r.suspendedLanes,(d&u)!==u){ot(),r.pingedLanes|=r.suspendedLanes&d;break}r.timeoutHandle=Au(br.bind(null,r,mt,Rn),i);break}br(r,mt,Rn);break;case 4:if(Zn(r,u),(u&4194240)===u)break;for(i=r.eventTimes,d=-1;0<u;){var m=31-$t(u);h=1<<m,m=i[m],m>d&&(d=m),u&=~h}if(u=d,u=De()-u,u=(120>u?120:480>u?480:1080>u?1080:1920>u?1920:3e3>u?3e3:4320>u?4320:1960*fw(u/1960))-u,10<u){r.timeoutHandle=Au(br.bind(null,r,mt,Rn),u);break}br(r,mt,Rn);break;case 5:br(r,mt,Rn);break;default:throw Error(n(329))}}}return gt(r,De()),r.callbackNode===o?Lm.bind(null,r):null}function Sc(r,i){var o=Ms;return r.current.memoizedState.isDehydrated&&(Mr(r,i).flags|=256),r=Sa(r,i),r!==2&&(i=mt,mt=o,i!==null&&Ic(i)),r}function Ic(r){mt===null?mt=r:mt.push.apply(mt,r)}function pw(r){for(var i=r;;){if(i.flags&16384){var o=i.updateQueue;if(o!==null&&(o=o.stores,o!==null))for(var u=0;u<o.length;u++){var d=o[u],h=d.getSnapshot;d=d.value;try{if(!qt(h(),d))return!1}catch{return!1}}}if(o=i.child,i.subtreeFlags&16384&&o!==null)o.return=i,i=o;else{if(i===r)break;for(;i.sibling===null;){if(i.return===null||i.return===r)return!0;i=i.return}i.sibling.return=i.return,i=i.sibling}}return!0}function Zn(r,i){for(i&=~wc,i&=~ya,r.suspendedLanes|=i,r.pingedLanes&=~i,r=r.expirationTimes;0<i;){var o=31-$t(i),u=1<<o;r[o]=-1,i&=~u}}function Fm(r){if((se&6)!==0)throw Error(n(327));Pi();var i=Oo(r,0);if((i&1)===0)return gt(r,De()),null;var o=Sa(r,i);if(r.tag!==0&&o===2){var u=ru(r);u!==0&&(i=u,o=Sc(r,u))}if(o===1)throw o=Os,Mr(r,0),Zn(r,i),gt(r,De()),o;if(o===6)throw Error(n(345));return r.finishedWork=r.current.alternate,r.finishedLanes=i,br(r,mt,Rn),gt(r,De()),null}function Tc(r,i){var o=se;se|=1;try{return r(i)}finally{se=o,se===0&&(Ni=De()+500,Xo&&qn())}}function Or(r){Xn!==null&&Xn.tag===0&&(se&6)===0&&Pi();var i=se;se|=1;var o=Lt.transition,u=me;try{if(Lt.transition=null,me=1,r)return r()}finally{me=u,Lt.transition=o,se=i,(se&6)===0&&qn()}}function Rc(){Nt=Ri.current,Ce(Ri)}function Mr(r,i){r.finishedWork=null,r.finishedLanes=0;var o=r.timeoutHandle;if(o!==-1&&(r.timeoutHandle=-1,W0(o)),Fe!==null)for(o=Fe.return;o!==null;){var u=o;switch(Lu(u),u.tag){case 1:u=u.type.childContextTypes,u!=null&&Qo();break;case 3:Si(),Ce(ht),Ce(Ze),Qu();break;case 5:Ku(u);break;case 4:Si();break;case 13:Ce(Ne);break;case 19:Ce(Ne);break;case 10:ju(u.type._context);break;case 22:case 23:Rc()}o=o.return}if($e=r,Fe=r=er(r.current,null),Je=Nt=i,Ve=0,Os=null,wc=ya=xr=0,mt=Ms=null,Nr!==null){for(i=0;i<Nr.length;i++)if(o=Nr[i],u=o.interleaved,u!==null){o.interleaved=null;var d=u.next,h=o.pending;if(h!==null){var m=h.next;h.next=d,u.next=m}o.pending=u}Nr=null}return r}function Um(r,i){do{var o=Fe;try{if(Vu(),aa.current=da,la){for(var u=Pe.memoizedState;u!==null;){var d=u.queue;d!==null&&(d.pending=null),u=u.next}la=!1}if(Ar=0,We=Be=Pe=null,Ts=!1,Rs=0,vc.current=null,o===null||o.return===null){Ve=1,Os=i,Fe=null;break}e:{var h=r,m=o.return,_=o,k=i;if(i=Je,_.flags|=32768,k!==null&&typeof k=="object"&&typeof k.then=="function"){var T=k,x=_,O=x.tag;if((x.mode&1)===0&&(O===0||O===11||O===15)){var P=x.alternate;P?(x.updateQueue=P.updateQueue,x.memoizedState=P.memoizedState,x.lanes=P.lanes):(x.updateQueue=null,x.memoizedState=null)}var F=um(m);if(F!==null){F.flags&=-257,cm(F,m,_,h,i),F.mode&1&&lm(h,T,i),i=F,k=T;var j=i.updateQueue;if(j===null){var H=new Set;H.add(k),i.updateQueue=H}else j.add(k);break e}else{if((i&1)===0){lm(h,T,i),Nc();break e}k=Error(n(426))}}else if(Ie&&_.mode&1){var Le=um(m);if(Le!==null){(Le.flags&65536)===0&&(Le.flags|=256),cm(Le,m,_,h,i),zu(Ii(k,_));break e}}h=k=Ii(k,_),Ve!==4&&(Ve=2),Ms===null?Ms=[h]:Ms.push(h),h=m;do{switch(h.tag){case 3:h.flags|=65536,i&=-i,h.lanes|=i;var S=om(h,k,i);Mp(h,S);break e;case 1:_=k;var E=h.type,I=h.stateNode;if((h.flags&128)===0&&(typeof E.getDerivedStateFromError=="function"||I!==null&&typeof I.componentDidCatch=="function"&&(Yn===null||!Yn.has(I)))){h.flags|=65536,i&=-i,h.lanes|=i;var b=am(h,_,i);Mp(h,b);break e}}h=h.return}while(h!==null)}Vm(o)}catch(W){i=W,Fe===o&&o!==null&&(Fe=o=o.return);continue}break}while(!0)}function zm(){var r=_a.current;return _a.current=da,r===null?da:r}function Nc(){(Ve===0||Ve===3||Ve===2)&&(Ve=4),$e===null||(xr&268435455)===0&&(ya&268435455)===0||Zn($e,Je)}function Sa(r,i){var o=se;se|=2;var u=zm();($e!==r||Je!==i)&&(Rn=null,Mr(r,i));do try{mw();break}catch(d){Um(r,d)}while(!0);if(Vu(),se=o,_a.current=u,Fe!==null)throw Error(n(261));return $e=null,Je=0,Ve}function mw(){for(;Fe!==null;)Bm(Fe)}function gw(){for(;Fe!==null&&!V1();)Bm(Fe)}function Bm(r){var i=Wm(r.alternate,r,Nt);r.memoizedProps=r.pendingProps,i===null?Vm(r):Fe=i,vc.current=null}function Vm(r){var i=r;do{var o=i.alternate;if(r=i.return,(i.flags&32768)===0){if(o=lw(o,i,Nt),o!==null){Fe=o;return}}else{if(o=uw(o,i),o!==null){o.flags&=32767,Fe=o;return}if(r!==null)r.flags|=32768,r.subtreeFlags=0,r.deletions=null;else{Ve=6,Fe=null;return}}if(i=i.sibling,i!==null){Fe=i;return}Fe=i=r}while(i!==null);Ve===0&&(Ve=5)}function br(r,i,o){var u=me,d=Lt.transition;try{Lt.transition=null,me=1,_w(r,i,o,u)}finally{Lt.transition=d,me=u}return null}function _w(r,i,o,u){do Pi();while(Xn!==null);if((se&6)!==0)throw Error(n(327));o=r.finishedWork;var d=r.finishedLanes;if(o===null)return null;if(r.finishedWork=null,r.finishedLanes=0,o===r.current)throw Error(n(177));r.callbackNode=null,r.callbackPriority=0;var h=o.lanes|o.childLanes;if(X1(r,h),r===$e&&(Fe=$e=null,Je=0),(o.subtreeFlags&2064)===0&&(o.flags&2064)===0||wa||(wa=!0,$m(No,function(){return Pi(),null})),h=(o.flags&15990)!==0,(o.subtreeFlags&15990)!==0||h){h=Lt.transition,Lt.transition=null;var m=me;me=1;var _=se;se|=4,vc.current=null,dw(r,o),xm(o,r),F0(Nu),Do=!!Ru,Nu=Ru=null,r.current=o,hw(o),j1(),se=_,me=m,Lt.transition=h}else r.current=o;if(wa&&(wa=!1,Xn=r,ka=d),h=r.pendingLanes,h===0&&(Yn=null),$1(o.stateNode),gt(r,De()),i!==null)for(u=r.onRecoverableError,o=0;o<i.length;o++)d=i[o],u(d.value,{componentStack:d.stack,digest:d.digest});if(va)throw va=!1,r=Ec,Ec=null,r;return(ka&1)!==0&&r.tag!==0&&Pi(),h=r.pendingLanes,(h&1)!==0?r===Cc?bs++:(bs=0,Cc=r):bs=0,qn(),null}function Pi(){if(Xn!==null){var r=Pf(ka),i=Lt.transition,o=me;try{if(Lt.transition=null,me=16>r?16:r,Xn===null)var u=!1;else{if(r=Xn,Xn=null,ka=0,(se&6)!==0)throw Error(n(331));var d=se;for(se|=4,B=r.current;B!==null;){var h=B,m=h.child;if((B.flags&16)!==0){var _=h.deletions;if(_!==null){for(var k=0;k<_.length;k++){var T=_[k];for(B=T;B!==null;){var x=B;switch(x.tag){case 0:case 11:case 15:xs(8,x,h)}var O=x.child;if(O!==null)O.return=x,B=O;else for(;B!==null;){x=B;var P=x.sibling,F=x.return;if(Tm(x),x===T){B=null;break}if(P!==null){P.return=F,B=P;break}B=F}}}var j=h.alternate;if(j!==null){var H=j.child;if(H!==null){j.child=null;do{var Le=H.sibling;H.sibling=null,H=Le}while(H!==null)}}B=h}}if((h.subtreeFlags&2064)!==0&&m!==null)m.return=h,B=m;else e:for(;B!==null;){if(h=B,(h.flags&2048)!==0)switch(h.tag){case 0:case 11:case 15:xs(9,h,h.return)}var S=h.sibling;if(S!==null){S.return=h.return,B=S;break e}B=h.return}}var E=r.current;for(B=E;B!==null;){m=B;var I=m.child;if((m.subtreeFlags&2064)!==0&&I!==null)I.return=m,B=I;else e:for(m=E;B!==null;){if(_=B,(_.flags&2048)!==0)try{switch(_.tag){case 0:case 11:case 15:ga(9,_)}}catch(W){Oe(_,_.return,W)}if(_===m){B=null;break e}var b=_.sibling;if(b!==null){b.return=_.return,B=b;break e}B=_.return}}if(se=d,qn(),ln&&typeof ln.onPostCommitFiberRoot=="function")try{ln.onPostCommitFiberRoot(Po,r)}catch{}u=!0}return u}finally{me=o,Lt.transition=i}}return!1}function jm(r,i,o){i=Ii(o,i),i=om(r,i,1),r=Gn(r,i,1),i=ot(),r!==null&&(is(r,1,i),gt(r,i))}function Oe(r,i,o){if(r.tag===3)jm(r,r,o);else for(;i!==null;){if(i.tag===3){jm(i,r,o);break}else if(i.tag===1){var u=i.stateNode;if(typeof i.type.getDerivedStateFromError=="function"||typeof u.componentDidCatch=="function"&&(Yn===null||!Yn.has(u))){r=Ii(o,r),r=am(i,r,1),i=Gn(i,r,1),r=ot(),i!==null&&(is(i,1,r),gt(i,r));break}}i=i.return}}function yw(r,i,o){var u=r.pingCache;u!==null&&u.delete(i),i=ot(),r.pingedLanes|=r.suspendedLanes&o,$e===r&&(Je&o)===o&&(Ve===4||Ve===3&&(Je&130023424)===Je&&500>De()-kc?Mr(r,0):wc|=o),gt(r,i)}function Hm(r,i){i===0&&((r.mode&1)===0?i=1:(i=xo,xo<<=1,(xo&130023424)===0&&(xo=4194304)));var o=ot();r=Sn(r,i),r!==null&&(is(r,i,o),gt(r,o))}function vw(r){var i=r.memoizedState,o=0;i!==null&&(o=i.retryLane),Hm(r,o)}function ww(r,i){var o=0;switch(r.tag){case 13:var u=r.stateNode,d=r.memoizedState;d!==null&&(o=d.retryLane);break;case 19:u=r.stateNode;break;default:throw Error(n(314))}u!==null&&u.delete(i),Hm(r,o)}var Wm;Wm=function(r,i,o){if(r!==null)if(r.memoizedProps!==i.pendingProps||ht.current)pt=!0;else{if((r.lanes&o)===0&&(i.flags&128)===0)return pt=!1,aw(r,i,o);pt=(r.flags&131072)!==0}else pt=!1,Ie&&(i.flags&1048576)!==0&&Cp(i,Zo,i.index);switch(i.lanes=0,i.tag){case 2:var u=i.type;pa(r,i),r=i.pendingProps;var d=_i(i,Ze.current);Ci(i,o),d=Ju(null,i,u,r,d,o);var h=Zu();return i.flags|=1,typeof d=="object"&&d!==null&&typeof d.render=="function"&&d.$$typeof===void 0?(i.tag=1,i.memoizedState=null,i.updateQueue=null,ft(u)?(h=!0,Yo(i)):h=!1,i.memoizedState=d.state!==null&&d.state!==void 0?d.state:null,$u(i),d.updater=ha,i.stateNode=d,d._reactInternals=i,sc(i,u,r,o),i=uc(null,i,u,!0,h,o)):(i.tag=0,Ie&&h&&Du(i),st(null,i,d,o),i=i.child),i;case 16:u=i.elementType;e:{switch(pa(r,i),r=i.pendingProps,d=u._init,u=d(u._payload),i.type=u,d=i.tag=Ew(u),r=Gt(u,r),d){case 0:i=lc(null,i,u,r,o);break e;case 1:i=gm(null,i,u,r,o);break e;case 11:i=dm(null,i,u,r,o);break e;case 14:i=hm(null,i,u,Gt(u.type,r),o);break e}throw Error(n(306,u,""))}return i;case 0:return u=i.type,d=i.pendingProps,d=i.elementType===u?d:Gt(u,d),lc(r,i,u,d,o);case 1:return u=i.type,d=i.pendingProps,d=i.elementType===u?d:Gt(u,d),gm(r,i,u,d,o);case 3:e:{if(_m(i),r===null)throw Error(n(387));u=i.pendingProps,h=i.memoizedState,d=h.element,Op(r,i),sa(i,u,null,o);var m=i.memoizedState;if(u=m.element,h.isDehydrated)if(h={element:u,isDehydrated:!1,cache:m.cache,pendingSuspenseBoundaries:m.pendingSuspenseBoundaries,transitions:m.transitions},i.updateQueue.baseState=h,i.memoizedState=h,i.flags&256){d=Ii(Error(n(423)),i),i=ym(r,i,u,o,d);break e}else if(u!==d){d=Ii(Error(n(424)),i),i=ym(r,i,u,o,d);break e}else for(Rt=Hn(i.stateNode.containerInfo.firstChild),Tt=i,Ie=!0,Kt=null,o=Ap(i,null,u,o),i.child=o;o;)o.flags=o.flags&-3|4096,o=o.sibling;else{if(wi(),u===d){i=Tn(r,i,o);break e}st(r,i,u,o)}i=i.child}return i;case 5:return Dp(i),r===null&&Uu(i),u=i.type,d=i.pendingProps,h=r!==null?r.memoizedProps:null,m=d.children,Pu(u,d)?m=null:h!==null&&Pu(u,h)&&(i.flags|=32),mm(r,i),st(r,i,m,o),i.child;case 6:return r===null&&Uu(i),null;case 13:return vm(r,i,o);case 4:return qu(i,i.stateNode.containerInfo),u=i.pendingProps,r===null?i.child=ki(i,null,u,o):st(r,i,u,o),i.child;case 11:return u=i.type,d=i.pendingProps,d=i.elementType===u?d:Gt(u,d),dm(r,i,u,d,o);case 7:return st(r,i,i.pendingProps,o),i.child;case 8:return st(r,i,i.pendingProps.children,o),i.child;case 12:return st(r,i,i.pendingProps.children,o),i.child;case 10:e:{if(u=i.type._context,d=i.pendingProps,h=i.memoizedProps,m=d.value,ve(na,u._currentValue),u._currentValue=m,h!==null)if(qt(h.value,m)){if(h.children===d.children&&!ht.current){i=Tn(r,i,o);break e}}else for(h=i.child,h!==null&&(h.return=i);h!==null;){var _=h.dependencies;if(_!==null){m=h.child;for(var k=_.firstContext;k!==null;){if(k.context===u){if(h.tag===1){k=In(-1,o&-o),k.tag=2;var T=h.updateQueue;if(T!==null){T=T.shared;var x=T.pending;x===null?k.next=k:(k.next=x.next,x.next=k),T.pending=k}}h.lanes|=o,k=h.alternate,k!==null&&(k.lanes|=o),Hu(h.return,o,i),_.lanes|=o;break}k=k.next}}else if(h.tag===10)m=h.type===i.type?null:h.child;else if(h.tag===18){if(m=h.return,m===null)throw Error(n(341));m.lanes|=o,_=m.alternate,_!==null&&(_.lanes|=o),Hu(m,o,i),m=h.sibling}else m=h.child;if(m!==null)m.return=h;else for(m=h;m!==null;){if(m===i){m=null;break}if(h=m.sibling,h!==null){h.return=m.return,m=h;break}m=m.return}h=m}st(r,i,d.children,o),i=i.child}return i;case 9:return d=i.type,u=i.pendingProps.children,Ci(i,o),d=bt(d),u=u(d),i.flags|=1,st(r,i,u,o),i.child;case 14:return u=i.type,d=Gt(u,i.pendingProps),d=Gt(u.type,d),hm(r,i,u,d,o);case 15:return fm(r,i,i.type,i.pendingProps,o);case 17:return u=i.type,d=i.pendingProps,d=i.elementType===u?d:Gt(u,d),pa(r,i),i.tag=1,ft(u)?(r=!0,Yo(i)):r=!1,Ci(i,o),im(i,u,d),sc(i,u,d,o),uc(null,i,u,!0,r,o);case 19:return km(r,i,o);case 22:return pm(r,i,o)}throw Error(n(156,i.tag))};function $m(r,i){return Sf(r,i)}function kw(r,i,o,u){this.tag=r,this.key=o,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=i,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=u,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Ft(r,i,o,u){return new kw(r,i,o,u)}function Pc(r){return r=r.prototype,!(!r||!r.isReactComponent)}function Ew(r){if(typeof r=="function")return Pc(r)?1:0;if(r!=null){if(r=r.$$typeof,r===on)return 11;if(r===an)return 14}return 2}function er(r,i){var o=r.alternate;return o===null?(o=Ft(r.tag,i,r.key,r.mode),o.elementType=r.elementType,o.type=r.type,o.stateNode=r.stateNode,o.alternate=r,r.alternate=o):(o.pendingProps=i,o.type=r.type,o.flags=0,o.subtreeFlags=0,o.deletions=null),o.flags=r.flags&14680064,o.childLanes=r.childLanes,o.lanes=r.lanes,o.child=r.child,o.memoizedProps=r.memoizedProps,o.memoizedState=r.memoizedState,o.updateQueue=r.updateQueue,i=r.dependencies,o.dependencies=i===null?null:{lanes:i.lanes,firstContext:i.firstContext},o.sibling=r.sibling,o.index=r.index,o.ref=r.ref,o}function Ia(r,i,o,u,d,h){var m=2;if(u=r,typeof r=="function")Pc(r)&&(m=1);else if(typeof r=="string")m=5;else e:switch(r){case ze:return Dr(o.children,d,h,i);case He:m=8,d|=8;break;case xt:return r=Ft(12,o,i,d|2),r.elementType=xt,r.lanes=h,r;case Ct:return r=Ft(13,o,i,d),r.elementType=Ct,r.lanes=h,r;case Wt:return r=Ft(19,o,i,d),r.elementType=Wt,r.lanes=h,r;case xe:return Ta(o,d,h,i);default:if(typeof r=="object"&&r!==null)switch(r.$$typeof){case Ht:m=10;break e;case Er:m=9;break e;case on:m=11;break e;case an:m=14;break e;case dt:m=16,u=null;break e}throw Error(n(130,r==null?r:typeof r,""))}return i=Ft(m,o,i,d),i.elementType=r,i.type=u,i.lanes=h,i}function Dr(r,i,o,u){return r=Ft(7,r,u,i),r.lanes=o,r}function Ta(r,i,o,u){return r=Ft(22,r,u,i),r.elementType=xe,r.lanes=o,r.stateNode={isHidden:!1},r}function Ac(r,i,o){return r=Ft(6,r,null,i),r.lanes=o,r}function xc(r,i,o){return i=Ft(4,r.children!==null?r.children:[],r.key,i),i.lanes=o,i.stateNode={containerInfo:r.containerInfo,pendingChildren:null,implementation:r.implementation},i}function Cw(r,i,o,u,d){this.tag=i,this.containerInfo=r,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=iu(0),this.expirationTimes=iu(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=iu(0),this.identifierPrefix=u,this.onRecoverableError=d,this.mutableSourceEagerHydrationData=null}function Oc(r,i,o,u,d,h,m,_,k){return r=new Cw(r,i,o,_,k),i===1?(i=1,h===!0&&(i|=8)):i=0,h=Ft(3,null,null,i),r.current=h,h.stateNode=r,h.memoizedState={element:u,isDehydrated:o,cache:null,transitions:null,pendingSuspenseBoundaries:null},$u(h),r}function Sw(r,i,o){var u=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Re,key:u==null?null:""+u,children:r,containerInfo:i,implementation:o}}function qm(r){if(!r)return $n;r=r._reactInternals;e:{if(Cr(r)!==r||r.tag!==1)throw Error(n(170));var i=r;do{switch(i.tag){case 3:i=i.stateNode.context;break e;case 1:if(ft(i.type)){i=i.stateNode.__reactInternalMemoizedMergedChildContext;break e}}i=i.return}while(i!==null);throw Error(n(171))}if(r.tag===1){var o=r.type;if(ft(o))return wp(r,o,i)}return i}function Km(r,i,o,u,d,h,m,_,k){return r=Oc(o,u,!0,r,d,h,m,_,k),r.context=qm(null),o=r.current,u=ot(),d=Jn(o),h=In(u,d),h.callback=i??null,Gn(o,h,d),r.current.lanes=d,is(r,d,u),gt(r,u),r}function Ra(r,i,o,u){var d=i.current,h=ot(),m=Jn(d);return o=qm(o),i.context===null?i.context=o:i.pendingContext=o,i=In(h,m),i.payload={element:r},u=u===void 0?null:u,u!==null&&(i.callback=u),r=Gn(d,i,m),r!==null&&(Xt(r,d,m,h),ia(r,d,m)),m}function Na(r){if(r=r.current,!r.child)return null;switch(r.child.tag){case 5:return r.child.stateNode;default:return r.child.stateNode}}function Gm(r,i){if(r=r.memoizedState,r!==null&&r.dehydrated!==null){var o=r.retryLane;r.retryLane=o!==0&&o<i?o:i}}function Mc(r,i){Gm(r,i),(r=r.alternate)&&Gm(r,i)}function Iw(){return null}var Qm=typeof reportError=="function"?reportError:function(r){console.error(r)};function bc(r){this._internalRoot=r}Pa.prototype.render=bc.prototype.render=function(r){var i=this._internalRoot;if(i===null)throw Error(n(409));Ra(r,i,null,null)},Pa.prototype.unmount=bc.prototype.unmount=function(){var r=this._internalRoot;if(r!==null){this._internalRoot=null;var i=r.containerInfo;Or(function(){Ra(null,r,null,null)}),i[wn]=null}};function Pa(r){this._internalRoot=r}Pa.prototype.unstable_scheduleHydration=function(r){if(r){var i=Of();r={blockedOn:null,target:r,priority:i};for(var o=0;o<Bn.length&&i!==0&&i<Bn[o].priority;o++);Bn.splice(o,0,r),o===0&&Df(r)}};function Dc(r){return!(!r||r.nodeType!==1&&r.nodeType!==9&&r.nodeType!==11)}function Aa(r){return!(!r||r.nodeType!==1&&r.nodeType!==9&&r.nodeType!==11&&(r.nodeType!==8||r.nodeValue!==" react-mount-point-unstable "))}function Ym(){}function Tw(r,i,o,u,d){if(d){if(typeof u=="function"){var h=u;u=function(){var T=Na(m);h.call(T)}}var m=Km(i,u,r,0,null,!1,!1,"",Ym);return r._reactRootContainer=m,r[wn]=m.current,ys(r.nodeType===8?r.parentNode:r),Or(),m}for(;d=r.lastChild;)r.removeChild(d);if(typeof u=="function"){var _=u;u=function(){var T=Na(k);_.call(T)}}var k=Oc(r,0,!1,null,null,!1,!1,"",Ym);return r._reactRootContainer=k,r[wn]=k.current,ys(r.nodeType===8?r.parentNode:r),Or(function(){Ra(i,k,o,u)}),k}function xa(r,i,o,u,d){var h=o._reactRootContainer;if(h){var m=h;if(typeof d=="function"){var _=d;d=function(){var k=Na(m);_.call(k)}}Ra(i,m,r,d)}else m=Tw(o,i,r,d,u);return Na(m)}Af=function(r){switch(r.tag){case 3:var i=r.stateNode;if(i.current.memoizedState.isDehydrated){var o=rs(i.pendingLanes);o!==0&&(su(i,o|1),gt(i,De()),(se&6)===0&&(Ni=De()+500,qn()))}break;case 13:Or(function(){var u=Sn(r,1);if(u!==null){var d=ot();Xt(u,r,1,d)}}),Mc(r,1)}},ou=function(r){if(r.tag===13){var i=Sn(r,134217728);if(i!==null){var o=ot();Xt(i,r,134217728,o)}Mc(r,134217728)}},xf=function(r){if(r.tag===13){var i=Jn(r),o=Sn(r,i);if(o!==null){var u=ot();Xt(o,r,i,u)}Mc(r,i)}},Of=function(){return me},Mf=function(r,i){var o=me;try{return me=r,i()}finally{me=o}},Jl=function(r,i,o){switch(i){case"input":if(Wl(r,o),i=o.name,o.type==="radio"&&i!=null){for(o=r;o.parentNode;)o=o.parentNode;for(o=o.querySelectorAll("input[name="+JSON.stringify(""+i)+'][type="radio"]'),i=0;i<o.length;i++){var u=o[i];if(u!==r&&u.form===r.form){var d=Go(u);if(!d)throw Error(n(90));nf(u),Wl(u,d)}}}break;case"textarea":lf(r,o);break;case"select":i=o.value,i!=null&&si(r,!!o.multiple,i,!1)}},_f=Tc,yf=Or;var Rw={usingClientEntryPoint:!1,Events:[ks,mi,Go,mf,gf,Tc]},Ds={findFiberByHostInstance:Sr,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Nw={bundleType:Ds.bundleType,version:Ds.version,rendererPackageName:Ds.rendererPackageName,rendererConfig:Ds.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:ee.ReactCurrentDispatcher,findHostInstanceByFiber:function(r){return r=Ef(r),r===null?null:r.stateNode},findFiberByHostInstance:Ds.findFiberByHostInstance||Iw,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Oa=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Oa.isDisabled&&Oa.supportsFiber)try{Po=Oa.inject(Nw),ln=Oa}catch{}}return _t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Rw,_t.createPortal=function(r,i){var o=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Dc(i))throw Error(n(200));return Sw(r,i,null,o)},_t.createRoot=function(r,i){if(!Dc(r))throw Error(n(299));var o=!1,u="",d=Qm;return i!=null&&(i.unstable_strictMode===!0&&(o=!0),i.identifierPrefix!==void 0&&(u=i.identifierPrefix),i.onRecoverableError!==void 0&&(d=i.onRecoverableError)),i=Oc(r,1,!1,null,null,o,!1,u,d),r[wn]=i.current,ys(r.nodeType===8?r.parentNode:r),new bc(i)},_t.findDOMNode=function(r){if(r==null)return null;if(r.nodeType===1)return r;var i=r._reactInternals;if(i===void 0)throw typeof r.render=="function"?Error(n(188)):(r=Object.keys(r).join(","),Error(n(268,r)));return r=Ef(i),r=r===null?null:r.stateNode,r},_t.flushSync=function(r){return Or(r)},_t.hydrate=function(r,i,o){if(!Aa(i))throw Error(n(200));return xa(null,r,i,!0,o)},_t.hydrateRoot=function(r,i,o){if(!Dc(r))throw Error(n(405));var u=o!=null&&o.hydratedSources||null,d=!1,h="",m=Qm;if(o!=null&&(o.unstable_strictMode===!0&&(d=!0),o.identifierPrefix!==void 0&&(h=o.identifierPrefix),o.onRecoverableError!==void 0&&(m=o.onRecoverableError)),i=Km(i,null,r,1,o??null,d,!1,h,m),r[wn]=i.current,ys(r),u)for(r=0;r<u.length;r++)o=u[r],d=o._getVersion,d=d(o._source),i.mutableSourceEagerHydrationData==null?i.mutableSourceEagerHydrationData=[o,d]:i.mutableSourceEagerHydrationData.push(o,d);return new Pa(i)},_t.render=function(r,i,o){if(!Aa(i))throw Error(n(200));return xa(null,r,i,!1,o)},_t.unmountComponentAtNode=function(r){if(!Aa(r))throw Error(n(40));return r._reactRootContainer?(Or(function(){xa(null,null,r,!1,function(){r._reactRootContainer=null,r[wn]=null})}),!0):!1},_t.unstable_batchedUpdates=Tc,_t.unstable_renderSubtreeIntoContainer=function(r,i,o,u){if(!Aa(o))throw Error(n(200));if(r==null||r._reactInternals===void 0)throw Error(n(38));return xa(r,i,o,!1,u)},_t.version="18.3.1-next-f1338f8080-20240426",_t}var ig;function N_(){if(ig)return Uc.exports;ig=1;function t(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(t)}catch(e){console.error(e)}}return t(),Uc.exports=Dw(),Uc.exports}var sg;function Lw(){if(sg)return Ma;sg=1;var t=N_();return Ma.createRoot=t.createRoot,Ma.hydrateRoot=t.hydrateRoot,Ma}var Fw=Lw();const WP=R_(Fw),Uw=()=>{};var og={};/**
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
 */const P_={NODE_ADMIN:!1,SDK_VERSION:"${JSCORE_VERSION}"};/**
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
 */const M=function(t,e){if(!t)throw Hi(e)},Hi=function(t){return new Error("Firebase Database ("+P_.SDK_VERSION+") INTERNAL ASSERT FAILED: "+t)};/**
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
 */const A_=function(t){const e=[];let n=0;for(let s=0;s<t.length;s++){let a=t.charCodeAt(s);a<128?e[n++]=a:a<2048?(e[n++]=a>>6|192,e[n++]=a&63|128):(a&64512)===55296&&s+1<t.length&&(t.charCodeAt(s+1)&64512)===56320?(a=65536+((a&1023)<<10)+(t.charCodeAt(++s)&1023),e[n++]=a>>18|240,e[n++]=a>>12&63|128,e[n++]=a>>6&63|128,e[n++]=a&63|128):(e[n++]=a>>12|224,e[n++]=a>>6&63|128,e[n++]=a&63|128)}return e},zw=function(t){const e=[];let n=0,s=0;for(;n<t.length;){const a=t[n++];if(a<128)e[s++]=String.fromCharCode(a);else if(a>191&&a<224){const l=t[n++];e[s++]=String.fromCharCode((a&31)<<6|l&63)}else if(a>239&&a<365){const l=t[n++],c=t[n++],f=t[n++],p=((a&7)<<18|(l&63)<<12|(c&63)<<6|f&63)-65536;e[s++]=String.fromCharCode(55296+(p>>10)),e[s++]=String.fromCharCode(56320+(p&1023))}else{const l=t[n++],c=t[n++];e[s++]=String.fromCharCode((a&15)<<12|(l&63)<<6|c&63)}}return e.join("")},Vd={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();const n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let a=0;a<t.length;a+=3){const l=t[a],c=a+1<t.length,f=c?t[a+1]:0,p=a+2<t.length,g=p?t[a+2]:0,y=l>>2,v=(l&3)<<4|f>>4;let w=(f&15)<<2|g>>6,N=g&63;p||(N=64,c||(w=64)),s.push(n[y],n[v],n[w],n[N])}return s.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(A_(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):zw(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();const n=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let a=0;a<t.length;){const l=n[t.charAt(a++)],f=a<t.length?n[t.charAt(a)]:0;++a;const g=a<t.length?n[t.charAt(a)]:64;++a;const v=a<t.length?n[t.charAt(a)]:64;if(++a,l==null||f==null||g==null||v==null)throw new Bw;const w=l<<2|f>>4;if(s.push(w),g!==64){const N=f<<4&240|g>>2;if(s.push(N),v!==64){const D=g<<6&192|v;s.push(D)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}};class Bw extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const x_=function(t){const e=A_(t);return Vd.encodeByteArray(e,!0)},Ha=function(t){return x_(t).replace(/\./g,"")},Wa=function(t){try{return Vd.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */function Vw(t){return O_(void 0,t)}function O_(t,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:const n=e;return new Date(n.getTime());case Object:t===void 0&&(t={});break;case Array:t=[];break;default:return e}for(const n in e)!e.hasOwnProperty(n)||!jw(n)||(t[n]=O_(t[n],e[n]));return t}function jw(t){return t!=="__proto__"}/**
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
 */const Ww=()=>Hw().__FIREBASE_DEFAULTS__,$w=()=>{if(typeof process>"u"||typeof og>"u")return;const t=og.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},qw=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=t&&Wa(t[1]);return e&&JSON.parse(e)},jd=()=>{try{return Uw()||Ww()||$w()||qw()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},Kw=t=>{var e,n;return(n=(e=jd())===null||e===void 0?void 0:e.emulatorHosts)===null||n===void 0?void 0:n[t]},M_=t=>{const e=Kw(t);if(!e)return;const n=e.lastIndexOf(":");if(n<=0||n+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const s=parseInt(e.substring(n+1),10);return e[0]==="["?[e.substring(1,n-1),s]:[e.substring(0,n),s]},b_=()=>{var t;return(t=jd())===null||t===void 0?void 0:t.config},Gw=t=>{var e;return(e=jd())===null||e===void 0?void 0:e[`_${t}`]};/**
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
 */function Jr(t){try{return(t.startsWith("http://")||t.startsWith("https://")?new URL(t).hostname:t).endsWith(".cloudworkstations.dev")}catch{return!1}}async function D_(t){return(await fetch(t,{credentials:"include"})).ok}/**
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
 */function L_(t,e){if(t.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const n={alg:"none",type:"JWT"},s=e||"demo-project",a=t.iat||0,l=t.sub||t.user_id;if(!l)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const c=Object.assign({iss:`https://securetoken.google.com/${s}`,aud:s,iat:a,exp:a+3600,auth_time:a,sub:l,user_id:l,firebase:{sign_in_provider:"custom",identities:{}}},t);return[Ha(JSON.stringify(n)),Ha(JSON.stringify(c)),""].join(".")}const js={};function Qw(){const t={prod:[],emulator:[]};for(const e of Object.keys(js))js[e]?t.emulator.push(e):t.prod.push(e);return t}function Yw(t){let e=document.getElementById(t),n=!1;return e||(e=document.createElement("div"),e.setAttribute("id",t),n=!0),{created:n,element:e}}let ag=!1;function F_(t,e){if(typeof window>"u"||typeof document>"u"||!Jr(window.location.host)||js[t]===e||js[t]||ag)return;js[t]=e;function n(w){return`__firebase__banner__${w}`}const s="__firebase__banner",l=Qw().prod.length>0;function c(){const w=document.getElementById(s);w&&w.remove()}function f(w){w.style.display="flex",w.style.background="#7faaf0",w.style.position="fixed",w.style.bottom="5px",w.style.left="5px",w.style.padding=".5em",w.style.borderRadius="5px",w.style.alignItems="center"}function p(w,N){w.setAttribute("width","24"),w.setAttribute("id",N),w.setAttribute("height","24"),w.setAttribute("viewBox","0 0 24 24"),w.setAttribute("fill","none"),w.style.marginLeft="-6px"}function g(){const w=document.createElement("span");return w.style.cursor="pointer",w.style.marginLeft="16px",w.style.fontSize="24px",w.innerHTML=" &times;",w.onclick=()=>{ag=!0,c()},w}function y(w,N){w.setAttribute("id",N),w.innerText="Learn more",w.href="https://firebase.google.com/docs/studio/preview-apps#preview-backend",w.setAttribute("target","__blank"),w.style.paddingLeft="5px",w.style.textDecoration="underline"}function v(){const w=Yw(s),N=n("text"),D=document.getElementById(N)||document.createElement("span"),U=n("learnmore"),z=document.getElementById(U)||document.createElement("a"),fe=n("preprendIcon"),de=document.getElementById(fe)||document.createElementNS("http://www.w3.org/2000/svg","svg");if(w.created){const ie=w.element;f(ie),y(z,U);const ee=g();p(de,fe),ie.append(de,D,z,ee),document.body.appendChild(ie)}l?(D.innerText="Preview backend disconnected.",de.innerHTML=`<g clip-path="url(#clip0_6013_33858)">
<path d="M4.8 17.6L12 5.6L19.2 17.6H4.8ZM6.91667 16.4H17.0833L12 7.93333L6.91667 16.4ZM12 15.6C12.1667 15.6 12.3056 15.5444 12.4167 15.4333C12.5389 15.3111 12.6 15.1667 12.6 15C12.6 14.8333 12.5389 14.6944 12.4167 14.5833C12.3056 14.4611 12.1667 14.4 12 14.4C11.8333 14.4 11.6889 14.4611 11.5667 14.5833C11.4556 14.6944 11.4 14.8333 11.4 15C11.4 15.1667 11.4556 15.3111 11.5667 15.4333C11.6889 15.5444 11.8333 15.6 12 15.6ZM11.4 13.6H12.6V10.4H11.4V13.6Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6013_33858">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`):(de.innerHTML=`<g clip-path="url(#clip0_6083_34804)">
<path d="M11.4 15.2H12.6V11.2H11.4V15.2ZM12 10C12.1667 10 12.3056 9.94444 12.4167 9.83333C12.5389 9.71111 12.6 9.56667 12.6 9.4C12.6 9.23333 12.5389 9.09444 12.4167 8.98333C12.3056 8.86111 12.1667 8.8 12 8.8C11.8333 8.8 11.6889 8.86111 11.5667 8.98333C11.4556 9.09444 11.4 9.23333 11.4 9.4C11.4 9.56667 11.4556 9.71111 11.5667 9.83333C11.6889 9.94444 11.8333 10 12 10ZM12 18.4C11.1222 18.4 10.2944 18.2333 9.51667 17.9C8.73889 17.5667 8.05556 17.1111 7.46667 16.5333C6.88889 15.9444 6.43333 15.2611 6.1 14.4833C5.76667 13.7056 5.6 12.8778 5.6 12C5.6 11.1111 5.76667 10.2833 6.1 9.51667C6.43333 8.73889 6.88889 8.06111 7.46667 7.48333C8.05556 6.89444 8.73889 6.43333 9.51667 6.1C10.2944 5.76667 11.1222 5.6 12 5.6C12.8889 5.6 13.7167 5.76667 14.4833 6.1C15.2611 6.43333 15.9389 6.89444 16.5167 7.48333C17.1056 8.06111 17.5667 8.73889 17.9 9.51667C18.2333 10.2833 18.4 11.1111 18.4 12C18.4 12.8778 18.2333 13.7056 17.9 14.4833C17.5667 15.2611 17.1056 15.9444 16.5167 16.5333C15.9389 17.1111 15.2611 17.5667 14.4833 17.9C13.7167 18.2333 12.8889 18.4 12 18.4ZM12 17.2C13.4444 17.2 14.6722 16.6944 15.6833 15.6833C16.6944 14.6722 17.2 13.4444 17.2 12C17.2 10.5556 16.6944 9.32778 15.6833 8.31667C14.6722 7.30555 13.4444 6.8 12 6.8C10.5556 6.8 9.32778 7.30555 8.31667 8.31667C7.30556 9.32778 6.8 10.5556 6.8 12C6.8 13.4444 7.30556 14.6722 8.31667 15.6833C9.32778 16.6944 10.5556 17.2 12 17.2Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6083_34804">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`,D.innerText="Preview backend running in this workspace."),D.setAttribute("id",N)}document.readyState==="loading"?window.addEventListener("DOMContentLoaded",v):v()}/**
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
 */function ct(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Hd(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(ct())}function Xw(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Jw(){const t=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof t=="object"&&t.id!==void 0}function U_(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Zw(){const t=ct();return t.indexOf("MSIE ")>=0||t.indexOf("Trident/")>=0}function ek(){return P_.NODE_ADMIN===!0}function z_(){try{return typeof indexedDB=="object"}catch{return!1}}function B_(){return new Promise((t,e)=>{try{let n=!0;const s="validate-browser-context-for-indexeddb-analytics-module",a=self.indexedDB.open(s);a.onsuccess=()=>{a.result.close(),n||self.indexedDB.deleteDatabase(s),t(!0)},a.onupgradeneeded=()=>{n=!1},a.onerror=()=>{var l;e(((l=a.error)===null||l===void 0?void 0:l.message)||"")}}catch(n){e(n)}})}function tk(){return!(typeof navigator>"u"||!navigator.cookieEnabled)}/**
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
 */const nk="FirebaseError";class vn extends Error{constructor(e,n,s){super(n),this.code=e,this.customData=s,this.name=nk,Object.setPrototypeOf(this,vn.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Zr.prototype.create)}}class Zr{constructor(e,n,s){this.service=e,this.serviceName=n,this.errors=s}create(e,...n){const s=n[0]||{},a=`${this.service}/${e}`,l=this.errors[e],c=l?rk(l,s):"Error",f=`${this.serviceName}: ${c} (${a}).`;return new vn(a,f,s)}}function rk(t,e){return t.replace(ik,(n,s)=>{const a=e[s];return a!=null?String(a):`<${s}?>`})}const ik=/\{\$([^}]+)}/g;/**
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
 */function Qs(t){return JSON.parse(t)}function je(t){return JSON.stringify(t)}/**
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
 */const V_=function(t){let e={},n={},s={},a="";try{const l=t.split(".");e=Qs(Wa(l[0])||""),n=Qs(Wa(l[1])||""),a=l[2],s=n.d||{},delete n.d}catch{}return{header:e,claims:n,data:s,signature:a}},sk=function(t){const e=V_(t),n=e.claims;return!!n&&typeof n=="object"&&n.hasOwnProperty("iat")},ok=function(t){const e=V_(t).claims;return typeof e=="object"&&e.admin===!0};/**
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
 */function sn(t,e){return Object.prototype.hasOwnProperty.call(t,e)}function jr(t,e){if(Object.prototype.hasOwnProperty.call(t,e))return t[e]}function $a(t){for(const e in t)if(Object.prototype.hasOwnProperty.call(t,e))return!1;return!0}function qa(t,e,n){const s={};for(const a in t)Object.prototype.hasOwnProperty.call(t,a)&&(s[a]=e.call(n,t[a],a,t));return s}function Ys(t,e){if(t===e)return!0;const n=Object.keys(t),s=Object.keys(e);for(const a of n){if(!s.includes(a))return!1;const l=t[a],c=e[a];if(lg(l)&&lg(c)){if(!Ys(l,c))return!1}else if(l!==c)return!1}for(const a of s)if(!n.includes(a))return!1;return!0}function lg(t){return t!==null&&typeof t=="object"}/**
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
 */function Wi(t){const e=[];for(const[n,s]of Object.entries(t))Array.isArray(s)?s.forEach(a=>{e.push(encodeURIComponent(n)+"="+encodeURIComponent(a))}):e.push(encodeURIComponent(n)+"="+encodeURIComponent(s));return e.length?"&"+e.join("&"):""}/**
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
 */class ak{constructor(){this.chain_=[],this.buf_=[],this.W_=[],this.pad_=[],this.inbuf_=0,this.total_=0,this.blockSize=512/8,this.pad_[0]=128;for(let e=1;e<this.blockSize;++e)this.pad_[e]=0;this.reset()}reset(){this.chain_[0]=1732584193,this.chain_[1]=4023233417,this.chain_[2]=2562383102,this.chain_[3]=271733878,this.chain_[4]=3285377520,this.inbuf_=0,this.total_=0}compress_(e,n){n||(n=0);const s=this.W_;if(typeof e=="string")for(let v=0;v<16;v++)s[v]=e.charCodeAt(n)<<24|e.charCodeAt(n+1)<<16|e.charCodeAt(n+2)<<8|e.charCodeAt(n+3),n+=4;else for(let v=0;v<16;v++)s[v]=e[n]<<24|e[n+1]<<16|e[n+2]<<8|e[n+3],n+=4;for(let v=16;v<80;v++){const w=s[v-3]^s[v-8]^s[v-14]^s[v-16];s[v]=(w<<1|w>>>31)&4294967295}let a=this.chain_[0],l=this.chain_[1],c=this.chain_[2],f=this.chain_[3],p=this.chain_[4],g,y;for(let v=0;v<80;v++){v<40?v<20?(g=f^l&(c^f),y=1518500249):(g=l^c^f,y=1859775393):v<60?(g=l&c|f&(l|c),y=2400959708):(g=l^c^f,y=3395469782);const w=(a<<5|a>>>27)+g+p+y+s[v]&4294967295;p=f,f=c,c=(l<<30|l>>>2)&4294967295,l=a,a=w}this.chain_[0]=this.chain_[0]+a&4294967295,this.chain_[1]=this.chain_[1]+l&4294967295,this.chain_[2]=this.chain_[2]+c&4294967295,this.chain_[3]=this.chain_[3]+f&4294967295,this.chain_[4]=this.chain_[4]+p&4294967295}update(e,n){if(e==null)return;n===void 0&&(n=e.length);const s=n-this.blockSize;let a=0;const l=this.buf_;let c=this.inbuf_;for(;a<n;){if(c===0)for(;a<=s;)this.compress_(e,a),a+=this.blockSize;if(typeof e=="string"){for(;a<n;)if(l[c]=e.charCodeAt(a),++c,++a,c===this.blockSize){this.compress_(l),c=0;break}}else for(;a<n;)if(l[c]=e[a],++c,++a,c===this.blockSize){this.compress_(l),c=0;break}}this.inbuf_=c,this.total_+=n}digest(){const e=[];let n=this.total_*8;this.inbuf_<56?this.update(this.pad_,56-this.inbuf_):this.update(this.pad_,this.blockSize-(this.inbuf_-56));for(let a=this.blockSize-1;a>=56;a--)this.buf_[a]=n&255,n/=256;this.compress_(this.buf_);let s=0;for(let a=0;a<5;a++)for(let l=24;l>=0;l-=8)e[s]=this.chain_[a]>>l&255,++s;return e}}function lk(t,e){const n=new uk(t,e);return n.subscribe.bind(n)}class uk{constructor(e,n){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=n,this.task.then(()=>{e(this)}).catch(s=>{this.error(s)})}next(e){this.forEachObserver(n=>{n.next(e)})}error(e){this.forEachObserver(n=>{n.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,n,s){let a;if(e===void 0&&n===void 0&&s===void 0)throw new Error("Missing Observer.");ck(e,["next","error","complete"])?a=e:a={next:e,error:n,complete:s},a.next===void 0&&(a.next=Vc),a.error===void 0&&(a.error=Vc),a.complete===void 0&&(a.complete=Vc);const l=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?a.error(this.finalError):a.complete()}catch{}}),this.observers.push(a),l}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let n=0;n<this.observers.length;n++)this.sendOne(n,e)}sendOne(e,n){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{n(this.observers[e])}catch(s){typeof console<"u"&&console.error&&console.error(s)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function ck(t,e){if(typeof t!="object"||t===null)return!1;for(const n of e)if(n in t&&typeof t[n]=="function")return!0;return!1}function Vc(){}function Hr(t,e){return`${t} failed: ${e} argument `}/**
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
 */const dk=function(t){const e=[];let n=0;for(let s=0;s<t.length;s++){let a=t.charCodeAt(s);if(a>=55296&&a<=56319){const l=a-55296;s++,M(s<t.length,"Surrogate pair missing trail surrogate.");const c=t.charCodeAt(s)-56320;a=65536+(l<<10)+c}a<128?e[n++]=a:a<2048?(e[n++]=a>>6|192,e[n++]=a&63|128):a<65536?(e[n++]=a>>12|224,e[n++]=a>>6&63|128,e[n++]=a&63|128):(e[n++]=a>>18|240,e[n++]=a>>12&63|128,e[n++]=a>>6&63|128,e[n++]=a&63|128)}return e},fl=function(t){let e=0;for(let n=0;n<t.length;n++){const s=t.charCodeAt(n);s<128?e++:s<2048?e+=2:s>=55296&&s<=56319?(e+=4,n++):e+=3}return e};/**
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
 */function ce(t){return t&&t._delegate?t._delegate:t}class kt{constructor(e,n,s){this.name=e,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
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
 */class ud{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){const s=new Pt;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{const a=this.getOrInitializeService({instanceIdentifier:n});a&&s.resolve(a)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){var n;const s=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),a=(n=e==null?void 0:e.optional)!==null&&n!==void 0?n:!1;if(this.isInitialized(s)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:s})}catch(l){if(a)return null;throw l}else{if(a)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(fk(e))try{this.getOrInitializeService({instanceIdentifier:Lr})}catch{}for(const[n,s]of this.instancesDeferred.entries()){const a=this.normalizeInstanceIdentifier(n);try{const l=this.getOrInitializeService({instanceIdentifier:a});s.resolve(l)}catch{}}}}clearInstance(e=Lr){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=Lr){return this.instances.has(e)}getOptions(e=Lr){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:n={}}=e,s=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const a=this.getOrInitializeService({instanceIdentifier:s,options:n});for(const[l,c]of this.instancesDeferred.entries()){const f=this.normalizeInstanceIdentifier(l);s===f&&c.resolve(a)}return a}onInit(e,n){var s;const a=this.normalizeInstanceIdentifier(n),l=(s=this.onInitCallbacks.get(a))!==null&&s!==void 0?s:new Set;l.add(e),this.onInitCallbacks.set(a,l);const c=this.instances.get(a);return c&&e(c,a),()=>{l.delete(e)}}invokeOnInitCallbacks(e,n){const s=this.onInitCallbacks.get(n);if(s)for(const a of s)try{a(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let s=this.instances.get(e);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:hk(e),options:n}),this.instances.set(e,s),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(s,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,s)}catch{}return s||null}normalizeInstanceIdentifier(e=Lr){return this.component?this.component.multipleInstances?e:Lr:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function hk(t){return t===Lr?void 0:t}function fk(t){return t.instantiationMode==="EAGER"}/**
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
 */class j_{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const n=new ud(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}}/**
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
 */var ge;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(ge||(ge={}));const pk={debug:ge.DEBUG,verbose:ge.VERBOSE,info:ge.INFO,warn:ge.WARN,error:ge.ERROR,silent:ge.SILENT},mk=ge.INFO,gk={[ge.DEBUG]:"log",[ge.VERBOSE]:"log",[ge.INFO]:"info",[ge.WARN]:"warn",[ge.ERROR]:"error"},_k=(t,e,...n)=>{if(e<t.logLevel)return;const s=new Date().toISOString(),a=gk[e];if(a)console[a](`[${s}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Wd{constructor(e){this.name=e,this._logLevel=mk,this._logHandler=_k,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in ge))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?pk[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,ge.DEBUG,...e),this._logHandler(this,ge.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,ge.VERBOSE,...e),this._logHandler(this,ge.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,ge.INFO,...e),this._logHandler(this,ge.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,ge.WARN,...e),this._logHandler(this,ge.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,ge.ERROR,...e),this._logHandler(this,ge.ERROR,...e)}}const yk=(t,e)=>e.some(n=>t instanceof n);let ug,cg;function vk(){return ug||(ug=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function wk(){return cg||(cg=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const H_=new WeakMap,cd=new WeakMap,W_=new WeakMap,jc=new WeakMap,$d=new WeakMap;function kk(t){const e=new Promise((n,s)=>{const a=()=>{t.removeEventListener("success",l),t.removeEventListener("error",c)},l=()=>{n(On(t.result)),a()},c=()=>{s(t.error),a()};t.addEventListener("success",l),t.addEventListener("error",c)});return e.then(n=>{n instanceof IDBCursor&&H_.set(n,t)}).catch(()=>{}),$d.set(e,t),e}function Ek(t){if(cd.has(t))return;const e=new Promise((n,s)=>{const a=()=>{t.removeEventListener("complete",l),t.removeEventListener("error",c),t.removeEventListener("abort",c)},l=()=>{n(),a()},c=()=>{s(t.error||new DOMException("AbortError","AbortError")),a()};t.addEventListener("complete",l),t.addEventListener("error",c),t.addEventListener("abort",c)});cd.set(t,e)}let dd={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return cd.get(t);if(e==="objectStoreNames")return t.objectStoreNames||W_.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return On(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function Ck(t){dd=t(dd)}function Sk(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){const s=t.call(Hc(this),e,...n);return W_.set(s,e.sort?e.sort():[e]),On(s)}:wk().includes(t)?function(...e){return t.apply(Hc(this),e),On(H_.get(this))}:function(...e){return On(t.apply(Hc(this),e))}}function Ik(t){return typeof t=="function"?Sk(t):(t instanceof IDBTransaction&&Ek(t),yk(t,vk())?new Proxy(t,dd):t)}function On(t){if(t instanceof IDBRequest)return kk(t);if(jc.has(t))return jc.get(t);const e=Ik(t);return e!==t&&(jc.set(t,e),$d.set(e,t)),e}const Hc=t=>$d.get(t);function pl(t,e,{blocked:n,upgrade:s,blocking:a,terminated:l}={}){const c=indexedDB.open(t,e),f=On(c);return s&&c.addEventListener("upgradeneeded",p=>{s(On(c.result),p.oldVersion,p.newVersion,On(c.transaction),p)}),n&&c.addEventListener("blocked",p=>n(p.oldVersion,p.newVersion,p)),f.then(p=>{l&&p.addEventListener("close",()=>l()),a&&p.addEventListener("versionchange",g=>a(g.oldVersion,g.newVersion,g))}).catch(()=>{}),f}function Wc(t,{blocked:e}={}){const n=indexedDB.deleteDatabase(t);return e&&n.addEventListener("blocked",s=>e(s.oldVersion,s)),On(n).then(()=>{})}const Tk=["get","getKey","getAll","getAllKeys","count"],Rk=["put","add","delete","clear"],$c=new Map;function dg(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if($c.get(e))return $c.get(e);const n=e.replace(/FromIndex$/,""),s=e!==n,a=Rk.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(a||Tk.includes(n)))return;const l=async function(c,...f){const p=this.transaction(c,a?"readwrite":"readonly");let g=p.store;return s&&(g=g.index(f.shift())),(await Promise.all([g[n](...f),a&&p.done]))[0]};return $c.set(e,l),l}Ck(t=>({...t,get:(e,n,s)=>dg(e,n)||t.get(e,n,s),has:(e,n)=>!!dg(e,n)||t.has(e,n)}));/**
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
 */class Nk{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(Pk(n)){const s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}}function Pk(t){const e=t.getComponent();return(e==null?void 0:e.type)==="VERSION"}const hd="@firebase/app",hg="0.13.2";/**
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
 */const bn=new Wd("@firebase/app"),Ak="@firebase/app-compat",xk="@firebase/analytics-compat",Ok="@firebase/analytics",Mk="@firebase/app-check-compat",bk="@firebase/app-check",Dk="@firebase/auth",Lk="@firebase/auth-compat",Fk="@firebase/database",Uk="@firebase/data-connect",zk="@firebase/database-compat",Bk="@firebase/functions",Vk="@firebase/functions-compat",jk="@firebase/installations",Hk="@firebase/installations-compat",Wk="@firebase/messaging",$k="@firebase/messaging-compat",qk="@firebase/performance",Kk="@firebase/performance-compat",Gk="@firebase/remote-config",Qk="@firebase/remote-config-compat",Yk="@firebase/storage",Xk="@firebase/storage-compat",Jk="@firebase/firestore",Zk="@firebase/ai",eE="@firebase/firestore-compat",tE="firebase",nE="11.10.0";/**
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
 */const fd="[DEFAULT]",rE={[hd]:"fire-core",[Ak]:"fire-core-compat",[Ok]:"fire-analytics",[xk]:"fire-analytics-compat",[bk]:"fire-app-check",[Mk]:"fire-app-check-compat",[Dk]:"fire-auth",[Lk]:"fire-auth-compat",[Fk]:"fire-rtdb",[Uk]:"fire-data-connect",[zk]:"fire-rtdb-compat",[Bk]:"fire-fn",[Vk]:"fire-fn-compat",[jk]:"fire-iid",[Hk]:"fire-iid-compat",[Wk]:"fire-fcm",[$k]:"fire-fcm-compat",[qk]:"fire-perf",[Kk]:"fire-perf-compat",[Gk]:"fire-rc",[Qk]:"fire-rc-compat",[Yk]:"fire-gcs",[Xk]:"fire-gcs-compat",[Jk]:"fire-fst",[eE]:"fire-fst-compat",[Zk]:"fire-vertex","fire-js":"fire-js",[tE]:"fire-js-all"};/**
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
 */const Fi=new Map,pd=new Map,md=new Map;function fg(t,e){try{t.container.addComponent(e)}catch(n){bn.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function rn(t){const e=t.name;if(md.has(e))return bn.debug(`There were multiple attempts to register component ${e}.`),!1;md.set(e,t);for(const n of Fi.values())fg(n,t);for(const n of pd.values())fg(n,t);return!0}function $i(t,e){const n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}function yt(t){return t==null?!1:t.settings!==void 0}/**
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
 */const iE={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},dr=new Zr("app","Firebase",iE);/**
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
 */class sE{constructor(e,n,s){this._isDeleted=!1,this._options=Object.assign({},e),this._config=Object.assign({},n),this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new kt("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw dr.create("app-deleted",{appName:this._name})}}/**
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
 */const ei=nE;function oE(t,e={}){let n=t;typeof e!="object"&&(e={name:e});const s=Object.assign({name:fd,automaticDataCollectionEnabled:!0},e),a=s.name;if(typeof a!="string"||!a)throw dr.create("bad-app-name",{appName:String(a)});if(n||(n=b_()),!n)throw dr.create("no-options");const l=Fi.get(a);if(l){if(Ys(n,l.options)&&Ys(s,l.config))return l;throw dr.create("duplicate-app",{appName:a})}const c=new j_(a);for(const p of md.values())c.addComponent(p);const f=new sE(n,s,c);return Fi.set(a,f),f}function qd(t=fd){const e=Fi.get(t);if(!e&&t===fd&&b_())return oE();if(!e)throw dr.create("no-app",{appName:t});return e}async function $P(t){let e=!1;const n=t.name;Fi.has(n)?(e=!0,Fi.delete(n)):pd.has(n)&&t.decRefCount()<=0&&(pd.delete(n),e=!0),e&&(await Promise.all(t.container.getProviders().map(s=>s.delete())),t.isDeleted=!0)}function wt(t,e,n){var s;let a=(s=rE[t])!==null&&s!==void 0?s:t;n&&(a+=`-${n}`);const l=a.match(/\s|\//),c=e.match(/\s|\//);if(l||c){const f=[`Unable to register library "${a}" with version "${e}":`];l&&f.push(`library name "${a}" contains illegal characters (whitespace or "/")`),l&&c&&f.push("and"),c&&f.push(`version name "${e}" contains illegal characters (whitespace or "/")`),bn.warn(f.join(" "));return}rn(new kt(`${a}-version`,()=>({library:a,version:e}),"VERSION"))}/**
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
 */const aE="firebase-heartbeat-database",lE=1,Xs="firebase-heartbeat-store";let qc=null;function $_(){return qc||(qc=pl(aE,lE,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(Xs)}catch(n){console.warn(n)}}}}).catch(t=>{throw dr.create("idb-open",{originalErrorMessage:t.message})})),qc}async function uE(t){try{const n=(await $_()).transaction(Xs),s=await n.objectStore(Xs).get(q_(t));return await n.done,s}catch(e){if(e instanceof vn)bn.warn(e.message);else{const n=dr.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});bn.warn(n.message)}}}async function pg(t,e){try{const s=(await $_()).transaction(Xs,"readwrite");await s.objectStore(Xs).put(e,q_(t)),await s.done}catch(n){if(n instanceof vn)bn.warn(n.message);else{const s=dr.create("idb-set",{originalErrorMessage:n==null?void 0:n.message});bn.warn(s.message)}}}function q_(t){return`${t.name}!${t.options.appId}`}/**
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
 */const cE=1024,dE=30;class hE{constructor(e){this.container=e,this._heartbeatsCache=null;const n=this.container.getProvider("app").getImmediate();this._storage=new pE(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var e,n;try{const a=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),l=mg();if(((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)===null||n===void 0?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===l||this._heartbeatsCache.heartbeats.some(c=>c.date===l))return;if(this._heartbeatsCache.heartbeats.push({date:l,agent:a}),this._heartbeatsCache.heartbeats.length>dE){const c=mE(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(c,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){bn.warn(s)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const n=mg(),{heartbeatsToSend:s,unsentEntries:a}=fE(this._heartbeatsCache.heartbeats),l=Ha(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=n,a.length>0?(this._heartbeatsCache.heartbeats=a,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),l}catch(n){return bn.warn(n),""}}}function mg(){return new Date().toISOString().substring(0,10)}function fE(t,e=cE){const n=[];let s=t.slice();for(const a of t){const l=n.find(c=>c.agent===a.agent);if(l){if(l.dates.push(a.date),gg(n)>e){l.dates.pop();break}}else if(n.push({agent:a.agent,dates:[a.date]}),gg(n)>e){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}class pE{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return z_()?B_().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const n=await uE(this.app);return n!=null&&n.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){var n;if(await this._canUseIndexedDBPromise){const a=await this.read();return pg(this.app,{lastSentHeartbeatDate:(n=e.lastSentHeartbeatDate)!==null&&n!==void 0?n:a.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){var n;if(await this._canUseIndexedDBPromise){const a=await this.read();return pg(this.app,{lastSentHeartbeatDate:(n=e.lastSentHeartbeatDate)!==null&&n!==void 0?n:a.lastSentHeartbeatDate,heartbeats:[...a.heartbeats,...e.heartbeats]})}else return}}function gg(t){return Ha(JSON.stringify({version:2,heartbeats:t})).length}function mE(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let s=1;s<t.length;s++)t[s].date<n&&(n=t[s].date,e=s);return e}/**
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
 */function gE(t){rn(new kt("platform-logger",e=>new Nk(e),"PRIVATE")),rn(new kt("heartbeat",e=>new hE(e),"PRIVATE")),wt(hd,hg,t),wt(hd,hg,"esm2017"),wt("fire-js","")}gE("");var _E="firebase",yE="11.10.0";/**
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
 */wt(_E,yE,"app");var _g={};const yg="@firebase/database",vg="1.0.20";/**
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
 */let K_="";function Kd(t){K_=t}/**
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
 */class vE{constructor(e){this.domStorage_=e,this.prefix_="firebase:"}set(e,n){n==null?this.domStorage_.removeItem(this.prefixedName_(e)):this.domStorage_.setItem(this.prefixedName_(e),je(n))}get(e){const n=this.domStorage_.getItem(this.prefixedName_(e));return n==null?null:Qs(n)}remove(e){this.domStorage_.removeItem(this.prefixedName_(e))}prefixedName_(e){return this.prefix_+e}toString(){return this.domStorage_.toString()}}/**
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
 */class wE{constructor(){this.cache_={},this.isInMemoryStorage=!0}set(e,n){n==null?delete this.cache_[e]:this.cache_[e]=n}get(e){return sn(this.cache_,e)?this.cache_[e]:null}remove(e){delete this.cache_[e]}}/**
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
 */const G_=function(t){try{if(typeof window<"u"&&typeof window[t]<"u"){const e=window[t];return e.setItem("firebase:sentinel","cache"),e.removeItem("firebase:sentinel"),new vE(e)}}catch{}return new wE},Ur=G_("localStorage"),gd=G_("sessionStorage");/**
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
 */const Oi=new Wd("@firebase/database"),Q_=(function(){let t=1;return function(){return t++}})(),Y_=function(t){const e=dk(t),n=new ak;n.update(e);const s=n.digest();return Vd.encodeByteArray(s)},ao=function(...t){let e="";for(let n=0;n<t.length;n++){const s=t[n];Array.isArray(s)||s&&typeof s=="object"&&typeof s.length=="number"?e+=ao.apply(null,s):typeof s=="object"?e+=je(s):e+=s,e+=" "}return e};let Br=null,wg=!0;const X_=function(t,e){M(!e||t===!0||t===!1,"Can't turn on custom loggers persistently."),t===!0?(Oi.logLevel=ge.VERBOSE,Br=Oi.log.bind(Oi),e&&gd.set("logging_enabled",!0)):typeof t=="function"?Br=t:(Br=null,gd.remove("logging_enabled"))},Qe=function(...t){if(wg===!0&&(wg=!1,Br===null&&gd.get("logging_enabled")===!0&&X_(!0)),Br){const e=ao.apply(null,t);Br(e)}},lo=function(t){return function(...e){Qe(t,...e)}},_d=function(...t){const e="FIREBASE INTERNAL ERROR: "+ao(...t);Oi.error(e)},gn=function(...t){const e=`FIREBASE FATAL ERROR: ${ao(...t)}`;throw Oi.error(e),new Error(e)},rt=function(...t){const e="FIREBASE WARNING: "+ao(...t);Oi.warn(e)},kE=function(){typeof window<"u"&&window.location&&window.location.protocol&&window.location.protocol.indexOf("https:")!==-1&&rt("Insecure Firebase access from a secure page. Please use https in calls to new Firebase().")},ml=function(t){return typeof t=="number"&&(t!==t||t===Number.POSITIVE_INFINITY||t===Number.NEGATIVE_INFINITY)},EE=function(t){if(document.readyState==="complete")t();else{let e=!1;const n=function(){if(!document.body){setTimeout(n,Math.floor(10));return}e||(e=!0,t())};document.addEventListener?(document.addEventListener("DOMContentLoaded",n,!1),window.addEventListener("load",n,!1)):document.attachEvent&&(document.attachEvent("onreadystatechange",()=>{document.readyState==="complete"&&n()}),window.attachEvent("onload",n))}},pr="[MIN_NAME]",Dn="[MAX_NAME]",ti=function(t,e){if(t===e)return 0;if(t===pr||e===Dn)return-1;if(e===pr||t===Dn)return 1;{const n=kg(t),s=kg(e);return n!==null?s!==null?n-s===0?t.length-e.length:n-s:-1:s!==null?1:t<e?-1:1}},CE=function(t,e){return t===e?0:t<e?-1:1},Fs=function(t,e){if(e&&t in e)return e[t];throw new Error("Missing required key ("+t+") in object: "+je(e))},Gd=function(t){if(typeof t!="object"||t===null)return je(t);const e=[];for(const s in t)e.push(s);e.sort();let n="{";for(let s=0;s<e.length;s++)s!==0&&(n+=","),n+=je(e[s]),n+=":",n+=Gd(t[e[s]]);return n+="}",n},J_=function(t,e){const n=t.length;if(n<=e)return[t];const s=[];for(let a=0;a<n;a+=e)a+e>n?s.push(t.substring(a,n)):s.push(t.substring(a,a+e));return s};function Ye(t,e){for(const n in t)t.hasOwnProperty(n)&&e(n,t[n])}const Z_=function(t){M(!ml(t),"Invalid JSON number");const e=11,n=52,s=(1<<e-1)-1;let a,l,c,f,p;t===0?(l=0,c=0,a=1/t===-1/0?1:0):(a=t<0,t=Math.abs(t),t>=Math.pow(2,1-s)?(f=Math.min(Math.floor(Math.log(t)/Math.LN2),s),l=f+s,c=Math.round(t*Math.pow(2,n-f)-Math.pow(2,n))):(l=0,c=Math.round(t/Math.pow(2,1-s-n))));const g=[];for(p=n;p;p-=1)g.push(c%2?1:0),c=Math.floor(c/2);for(p=e;p;p-=1)g.push(l%2?1:0),l=Math.floor(l/2);g.push(a?1:0),g.reverse();const y=g.join("");let v="";for(p=0;p<64;p+=8){let w=parseInt(y.substr(p,8),2).toString(16);w.length===1&&(w="0"+w),v=v+w}return v.toLowerCase()},SE=function(){return!!(typeof window=="object"&&window.chrome&&window.chrome.extension&&!/^chrome/.test(window.location.href))},IE=function(){return typeof Windows=="object"&&typeof Windows.UI=="object"};function TE(t,e){let n="Unknown Error";t==="too_big"?n="The data requested exceeds the maximum size that can be accessed with a single request.":t==="permission_denied"?n="Client doesn't have permission to access the desired data.":t==="unavailable"&&(n="The service is unavailable");const s=new Error(t+" at "+e._path.toString()+": "+n);return s.code=t.toUpperCase(),s}const RE=new RegExp("^-?(0*)\\d{1,10}$"),NE=-2147483648,PE=2147483647,kg=function(t){if(RE.test(t)){const e=Number(t);if(e>=NE&&e<=PE)return e}return null},qi=function(t){try{t()}catch(e){setTimeout(()=>{const n=e.stack||"";throw rt("Exception was thrown by user callback.",n),e},Math.floor(0))}},AE=function(){return(typeof window=="object"&&window.navigator&&window.navigator.userAgent||"").search(/googlebot|google webmaster tools|bingbot|yahoo! slurp|baiduspider|yandexbot|duckduckbot/i)>=0},Hs=function(t,e){const n=setTimeout(t,e);return typeof n=="number"&&typeof Deno<"u"&&Deno.unrefTimer?Deno.unrefTimer(n):typeof n=="object"&&n.unref&&n.unref(),n};/**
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
 */class xE{constructor(e,n){this.appCheckProvider=n,this.appName=e.name,yt(e)&&e.settings.appCheckToken&&(this.serverAppAppCheckToken=e.settings.appCheckToken),this.appCheck=n==null?void 0:n.getImmediate({optional:!0}),this.appCheck||n==null||n.get().then(s=>this.appCheck=s)}getToken(e){if(this.serverAppAppCheckToken){if(e)throw new Error("Attempted reuse of `FirebaseServerApp.appCheckToken` after previous usage failed.");return Promise.resolve({token:this.serverAppAppCheckToken})}return this.appCheck?this.appCheck.getToken(e):new Promise((n,s)=>{setTimeout(()=>{this.appCheck?this.getToken(e).then(n,s):n(null)},0)})}addTokenChangeListener(e){var n;(n=this.appCheckProvider)===null||n===void 0||n.get().then(s=>s.addTokenListener(e))}notifyForInvalidToken(){rt(`Provided AppCheck credentials for the app named "${this.appName}" are invalid. This usually indicates your app was not initialized correctly.`)}}/**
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
 */class OE{constructor(e,n,s){this.appName_=e,this.firebaseOptions_=n,this.authProvider_=s,this.auth_=null,this.auth_=s.getImmediate({optional:!0}),this.auth_||s.onInit(a=>this.auth_=a)}getToken(e){return this.auth_?this.auth_.getToken(e).catch(n=>n&&n.code==="auth/token-not-initialized"?(Qe("Got auth/token-not-initialized error.  Treating as null token."),null):Promise.reject(n)):new Promise((n,s)=>{setTimeout(()=>{this.auth_?this.getToken(e).then(n,s):n(null)},0)})}addTokenChangeListener(e){this.auth_?this.auth_.addAuthTokenListener(e):this.authProvider_.get().then(n=>n.addAuthTokenListener(e))}removeTokenChangeListener(e){this.authProvider_.get().then(n=>n.removeAuthTokenListener(e))}notifyForInvalidToken(){let e='Provided authentication credentials for the app named "'+this.appName_+'" are invalid. This usually indicates your app was not initialized correctly. ';"credential"in this.firebaseOptions_?e+='Make sure the "credential" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':"serviceAccount"in this.firebaseOptions_?e+='Make sure the "serviceAccount" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':e+='Make sure the "apiKey" and "databaseURL" properties provided to initializeApp() match the values provided for your app at https://console.firebase.google.com/.',rt(e)}}class Mi{constructor(e){this.accessToken=e}getToken(e){return Promise.resolve({accessToken:this.accessToken})}addTokenChangeListener(e){e(this.accessToken)}removeTokenChangeListener(e){}notifyForInvalidToken(){}}Mi.OWNER="owner";/**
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
 */const Qd="5",ey="v",ty="s",ny="r",ry="f",iy=/(console\.firebase|firebase-console-\w+\.corp|firebase\.corp)\.google\.com/,sy="ls",oy="p",yd="ac",ay="websocket",ly="long_polling";/**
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
 */class uy{constructor(e,n,s,a,l=!1,c="",f=!1,p=!1,g=null){this.secure=n,this.namespace=s,this.webSocketOnly=a,this.nodeAdmin=l,this.persistenceKey=c,this.includeNamespaceInQueryParams=f,this.isUsingEmulator=p,this.emulatorOptions=g,this._host=e.toLowerCase(),this._domain=this._host.substr(this._host.indexOf(".")+1),this.internalHost=Ur.get("host:"+e)||this._host}isCacheableHost(){return this.internalHost.substr(0,2)==="s-"}isCustomHost(){return this._domain!=="firebaseio.com"&&this._domain!=="firebaseio-demo.com"}get host(){return this._host}set host(e){e!==this.internalHost&&(this.internalHost=e,this.isCacheableHost()&&Ur.set("host:"+this._host,this.internalHost))}toString(){let e=this.toURLString();return this.persistenceKey&&(e+="<"+this.persistenceKey+">"),e}toURLString(){const e=this.secure?"https://":"http://",n=this.includeNamespaceInQueryParams?`?ns=${this.namespace}`:"";return`${e}${this.host}/${n}`}}function ME(t){return t.host!==t.internalHost||t.isCustomHost()||t.includeNamespaceInQueryParams}function cy(t,e,n){M(typeof e=="string","typeof type must == string"),M(typeof n=="object","typeof params must == object");let s;if(e===ay)s=(t.secure?"wss://":"ws://")+t.internalHost+"/.ws?";else if(e===ly)s=(t.secure?"https://":"http://")+t.internalHost+"/.lp?";else throw new Error("Unknown connection type: "+e);ME(t)&&(n.ns=t.namespace);const a=[];return Ye(n,(l,c)=>{a.push(l+"="+c)}),s+a.join("&")}/**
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
 */class bE{constructor(){this.counters_={}}incrementCounter(e,n=1){sn(this.counters_,e)||(this.counters_[e]=0),this.counters_[e]+=n}get(){return Vw(this.counters_)}}/**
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
 */const Kc={},Gc={};function Yd(t){const e=t.toString();return Kc[e]||(Kc[e]=new bE),Kc[e]}function DE(t,e){const n=t.toString();return Gc[n]||(Gc[n]=e()),Gc[n]}/**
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
 */class LE{constructor(e){this.onMessage_=e,this.pendingResponses=[],this.currentResponseNum=0,this.closeAfterResponse=-1,this.onClose=null}closeAfter(e,n){this.closeAfterResponse=e,this.onClose=n,this.closeAfterResponse<this.currentResponseNum&&(this.onClose(),this.onClose=null)}handleResponse(e,n){for(this.pendingResponses[e]=n;this.pendingResponses[this.currentResponseNum];){const s=this.pendingResponses[this.currentResponseNum];delete this.pendingResponses[this.currentResponseNum];for(let a=0;a<s.length;++a)s[a]&&qi(()=>{this.onMessage_(s[a])});if(this.currentResponseNum===this.closeAfterResponse){this.onClose&&(this.onClose(),this.onClose=null);break}this.currentResponseNum++}}}/**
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
 */const Eg="start",FE="close",UE="pLPCommand",zE="pRTLPCB",dy="id",hy="pw",fy="ser",BE="cb",VE="seg",jE="ts",HE="d",WE="dframe",py=1870,my=30,$E=py-my,qE=25e3,KE=3e4;class lr{constructor(e,n,s,a,l,c,f){this.connId=e,this.repoInfo=n,this.applicationId=s,this.appCheckToken=a,this.authToken=l,this.transportSessionId=c,this.lastSessionId=f,this.bytesSent=0,this.bytesReceived=0,this.everConnected_=!1,this.log_=lo(e),this.stats_=Yd(n),this.urlFn=p=>(this.appCheckToken&&(p[yd]=this.appCheckToken),cy(n,ly,p))}open(e,n){this.curSegmentNum=0,this.onDisconnect_=n,this.myPacketOrderer=new LE(e),this.isClosed_=!1,this.connectTimeoutTimer_=setTimeout(()=>{this.log_("Timed out trying to connect."),this.onClosed_(),this.connectTimeoutTimer_=null},Math.floor(KE)),EE(()=>{if(this.isClosed_)return;this.scriptTagHolder=new Xd((...l)=>{const[c,f,p,g,y]=l;if(this.incrementIncomingBytes_(l),!!this.scriptTagHolder)if(this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null),this.everConnected_=!0,c===Eg)this.id=f,this.password=p;else if(c===FE)f?(this.scriptTagHolder.sendNewPolls=!1,this.myPacketOrderer.closeAfter(f,()=>{this.onClosed_()})):this.onClosed_();else throw new Error("Unrecognized command received: "+c)},(...l)=>{const[c,f]=l;this.incrementIncomingBytes_(l),this.myPacketOrderer.handleResponse(c,f)},()=>{this.onClosed_()},this.urlFn);const s={};s[Eg]="t",s[fy]=Math.floor(Math.random()*1e8),this.scriptTagHolder.uniqueCallbackIdentifier&&(s[BE]=this.scriptTagHolder.uniqueCallbackIdentifier),s[ey]=Qd,this.transportSessionId&&(s[ty]=this.transportSessionId),this.lastSessionId&&(s[sy]=this.lastSessionId),this.applicationId&&(s[oy]=this.applicationId),this.appCheckToken&&(s[yd]=this.appCheckToken),typeof location<"u"&&location.hostname&&iy.test(location.hostname)&&(s[ny]=ry);const a=this.urlFn(s);this.log_("Connecting via long-poll to "+a),this.scriptTagHolder.addTag(a,()=>{})})}start(){this.scriptTagHolder.startLongPoll(this.id,this.password),this.addDisconnectPingFrame(this.id,this.password)}static forceAllow(){lr.forceAllow_=!0}static forceDisallow(){lr.forceDisallow_=!0}static isAvailable(){return lr.forceAllow_?!0:!lr.forceDisallow_&&typeof document<"u"&&document.createElement!=null&&!SE()&&!IE()}markConnectionHealthy(){}shutdown_(){this.isClosed_=!0,this.scriptTagHolder&&(this.scriptTagHolder.close(),this.scriptTagHolder=null),this.myDisconnFrame&&(document.body.removeChild(this.myDisconnFrame),this.myDisconnFrame=null),this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null)}onClosed_(){this.isClosed_||(this.log_("Longpoll is closing itself"),this.shutdown_(),this.onDisconnect_&&(this.onDisconnect_(this.everConnected_),this.onDisconnect_=null))}close(){this.isClosed_||(this.log_("Longpoll is being closed."),this.shutdown_())}send(e){const n=je(e);this.bytesSent+=n.length,this.stats_.incrementCounter("bytes_sent",n.length);const s=x_(n),a=J_(s,$E);for(let l=0;l<a.length;l++)this.scriptTagHolder.enqueueSegment(this.curSegmentNum,a.length,a[l]),this.curSegmentNum++}addDisconnectPingFrame(e,n){this.myDisconnFrame=document.createElement("iframe");const s={};s[WE]="t",s[dy]=e,s[hy]=n,this.myDisconnFrame.src=this.urlFn(s),this.myDisconnFrame.style.display="none",document.body.appendChild(this.myDisconnFrame)}incrementIncomingBytes_(e){const n=je(e).length;this.bytesReceived+=n,this.stats_.incrementCounter("bytes_received",n)}}class Xd{constructor(e,n,s,a){this.onDisconnect=s,this.urlFn=a,this.outstandingRequests=new Set,this.pendingSegs=[],this.currentSerial=Math.floor(Math.random()*1e8),this.sendNewPolls=!0;{this.uniqueCallbackIdentifier=Q_(),window[UE+this.uniqueCallbackIdentifier]=e,window[zE+this.uniqueCallbackIdentifier]=n,this.myIFrame=Xd.createIFrame_();let l="";this.myIFrame.src&&this.myIFrame.src.substr(0,11)==="javascript:"&&(l='<script>document.domain="'+document.domain+'";<\/script>');const c="<html><body>"+l+"</body></html>";try{this.myIFrame.doc.open(),this.myIFrame.doc.write(c),this.myIFrame.doc.close()}catch(f){Qe("frame writing exception"),f.stack&&Qe(f.stack),Qe(f)}}}static createIFrame_(){const e=document.createElement("iframe");if(e.style.display="none",document.body){document.body.appendChild(e);try{e.contentWindow.document||Qe("No IE domain setting required")}catch{const s=document.domain;e.src="javascript:void((function(){document.open();document.domain='"+s+"';document.close();})())"}}else throw"Document body has not initialized. Wait to initialize Firebase until after the document is ready.";return e.contentDocument?e.doc=e.contentDocument:e.contentWindow?e.doc=e.contentWindow.document:e.document&&(e.doc=e.document),e}close(){this.alive=!1,this.myIFrame&&(this.myIFrame.doc.body.textContent="",setTimeout(()=>{this.myIFrame!==null&&(document.body.removeChild(this.myIFrame),this.myIFrame=null)},Math.floor(0)));const e=this.onDisconnect;e&&(this.onDisconnect=null,e())}startLongPoll(e,n){for(this.myID=e,this.myPW=n,this.alive=!0;this.newRequest_(););}newRequest_(){if(this.alive&&this.sendNewPolls&&this.outstandingRequests.size<(this.pendingSegs.length>0?2:1)){this.currentSerial++;const e={};e[dy]=this.myID,e[hy]=this.myPW,e[fy]=this.currentSerial;let n=this.urlFn(e),s="",a=0;for(;this.pendingSegs.length>0&&this.pendingSegs[0].d.length+my+s.length<=py;){const c=this.pendingSegs.shift();s=s+"&"+VE+a+"="+c.seg+"&"+jE+a+"="+c.ts+"&"+HE+a+"="+c.d,a++}return n=n+s,this.addLongPollTag_(n,this.currentSerial),!0}else return!1}enqueueSegment(e,n,s){this.pendingSegs.push({seg:e,ts:n,d:s}),this.alive&&this.newRequest_()}addLongPollTag_(e,n){this.outstandingRequests.add(n);const s=()=>{this.outstandingRequests.delete(n),this.newRequest_()},a=setTimeout(s,Math.floor(qE)),l=()=>{clearTimeout(a),s()};this.addTag(e,l)}addTag(e,n){setTimeout(()=>{try{if(!this.sendNewPolls)return;const s=this.myIFrame.doc.createElement("script");s.type="text/javascript",s.async=!0,s.src=e,s.onload=s.onreadystatechange=function(){const a=s.readyState;(!a||a==="loaded"||a==="complete")&&(s.onload=s.onreadystatechange=null,s.parentNode&&s.parentNode.removeChild(s),n())},s.onerror=()=>{Qe("Long-poll script failed to load: "+e),this.sendNewPolls=!1,this.close()},this.myIFrame.doc.body.appendChild(s)}catch{}},Math.floor(1))}}/**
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
 */const GE=16384,QE=45e3;let Ka=null;typeof MozWebSocket<"u"?Ka=MozWebSocket:typeof WebSocket<"u"&&(Ka=WebSocket);class Ut{constructor(e,n,s,a,l,c,f){this.connId=e,this.applicationId=s,this.appCheckToken=a,this.authToken=l,this.keepaliveTimer=null,this.frames=null,this.totalFrames=0,this.bytesSent=0,this.bytesReceived=0,this.log_=lo(this.connId),this.stats_=Yd(n),this.connURL=Ut.connectionURL_(n,c,f,a,s),this.nodeAdmin=n.nodeAdmin}static connectionURL_(e,n,s,a,l){const c={};return c[ey]=Qd,typeof location<"u"&&location.hostname&&iy.test(location.hostname)&&(c[ny]=ry),n&&(c[ty]=n),s&&(c[sy]=s),a&&(c[yd]=a),l&&(c[oy]=l),cy(e,ay,c)}open(e,n){this.onDisconnect=n,this.onMessage=e,this.log_("Websocket connecting to "+this.connURL),this.everConnected_=!1,Ur.set("previous_websocket_failure",!0);try{let s;ek(),this.mySock=new Ka(this.connURL,[],s)}catch(s){this.log_("Error instantiating WebSocket.");const a=s.message||s.data;a&&this.log_(a),this.onClosed_();return}this.mySock.onopen=()=>{this.log_("Websocket connected."),this.everConnected_=!0},this.mySock.onclose=()=>{this.log_("Websocket connection was disconnected."),this.mySock=null,this.onClosed_()},this.mySock.onmessage=s=>{this.handleIncomingFrame(s)},this.mySock.onerror=s=>{this.log_("WebSocket error.  Closing connection.");const a=s.message||s.data;a&&this.log_(a),this.onClosed_()}}start(){}static forceDisallow(){Ut.forceDisallow_=!0}static isAvailable(){let e=!1;if(typeof navigator<"u"&&navigator.userAgent){const n=/Android ([0-9]{0,}\.[0-9]{0,})/,s=navigator.userAgent.match(n);s&&s.length>1&&parseFloat(s[1])<4.4&&(e=!0)}return!e&&Ka!==null&&!Ut.forceDisallow_}static previouslyFailed(){return Ur.isInMemoryStorage||Ur.get("previous_websocket_failure")===!0}markConnectionHealthy(){Ur.remove("previous_websocket_failure")}appendFrame_(e){if(this.frames.push(e),this.frames.length===this.totalFrames){const n=this.frames.join("");this.frames=null;const s=Qs(n);this.onMessage(s)}}handleNewFrameCount_(e){this.totalFrames=e,this.frames=[]}extractFrameCount_(e){if(M(this.frames===null,"We already have a frame buffer"),e.length<=6){const n=Number(e);if(!isNaN(n))return this.handleNewFrameCount_(n),null}return this.handleNewFrameCount_(1),e}handleIncomingFrame(e){if(this.mySock===null)return;const n=e.data;if(this.bytesReceived+=n.length,this.stats_.incrementCounter("bytes_received",n.length),this.resetKeepAlive(),this.frames!==null)this.appendFrame_(n);else{const s=this.extractFrameCount_(n);s!==null&&this.appendFrame_(s)}}send(e){this.resetKeepAlive();const n=je(e);this.bytesSent+=n.length,this.stats_.incrementCounter("bytes_sent",n.length);const s=J_(n,GE);s.length>1&&this.sendString_(String(s.length));for(let a=0;a<s.length;a++)this.sendString_(s[a])}shutdown_(){this.isClosed_=!0,this.keepaliveTimer&&(clearInterval(this.keepaliveTimer),this.keepaliveTimer=null),this.mySock&&(this.mySock.close(),this.mySock=null)}onClosed_(){this.isClosed_||(this.log_("WebSocket is closing itself"),this.shutdown_(),this.onDisconnect&&(this.onDisconnect(this.everConnected_),this.onDisconnect=null))}close(){this.isClosed_||(this.log_("WebSocket is being closed"),this.shutdown_())}resetKeepAlive(){clearInterval(this.keepaliveTimer),this.keepaliveTimer=setInterval(()=>{this.mySock&&this.sendString_("0"),this.resetKeepAlive()},Math.floor(QE))}sendString_(e){try{this.mySock.send(e)}catch(n){this.log_("Exception thrown from WebSocket.send():",n.message||n.data,"Closing connection."),setTimeout(this.onClosed_.bind(this),0)}}}Ut.responsesRequiredToBeHealthy=2;Ut.healthyTimeout=3e4;/**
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
 */class Ui{static get ALL_TRANSPORTS(){return[lr,Ut]}static get IS_TRANSPORT_INITIALIZED(){return this.globalTransportInitialized_}constructor(e){this.initTransports_(e)}initTransports_(e){const n=Ut&&Ut.isAvailable();let s=n&&!Ut.previouslyFailed();if(e.webSocketOnly&&(n||rt("wss:// URL used, but browser isn't known to support websockets.  Trying anyway."),s=!0),s)this.transports_=[Ut];else{const a=this.transports_=[];for(const l of Ui.ALL_TRANSPORTS)l&&l.isAvailable()&&a.push(l);Ui.globalTransportInitialized_=!0}}initialTransport(){if(this.transports_.length>0)return this.transports_[0];throw new Error("No transports available")}upgradeTransport(){return this.transports_.length>1?this.transports_[1]:null}}Ui.globalTransportInitialized_=!1;/**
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
 */const YE=6e4,XE=5e3,JE=10*1024,ZE=100*1024,Qc="t",Cg="d",eC="s",Sg="r",tC="e",Ig="o",Tg="a",Rg="n",Ng="p",nC="h";class rC{constructor(e,n,s,a,l,c,f,p,g,y){this.id=e,this.repoInfo_=n,this.applicationId_=s,this.appCheckToken_=a,this.authToken_=l,this.onMessage_=c,this.onReady_=f,this.onDisconnect_=p,this.onKill_=g,this.lastSessionId=y,this.connectionCount=0,this.pendingDataMessages=[],this.state_=0,this.log_=lo("c:"+this.id+":"),this.transportManager_=new Ui(n),this.log_("Connection created"),this.start_()}start_(){const e=this.transportManager_.initialTransport();this.conn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,null,this.lastSessionId),this.primaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const n=this.connReceiver_(this.conn_),s=this.disconnReceiver_(this.conn_);this.tx_=this.conn_,this.rx_=this.conn_,this.secondaryConn_=null,this.isHealthy_=!1,setTimeout(()=>{this.conn_&&this.conn_.open(n,s)},Math.floor(0));const a=e.healthyTimeout||0;a>0&&(this.healthyTimeout_=Hs(()=>{this.healthyTimeout_=null,this.isHealthy_||(this.conn_&&this.conn_.bytesReceived>ZE?(this.log_("Connection exceeded healthy timeout but has received "+this.conn_.bytesReceived+" bytes.  Marking connection healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()):this.conn_&&this.conn_.bytesSent>JE?this.log_("Connection exceeded healthy timeout but has sent "+this.conn_.bytesSent+" bytes.  Leaving connection alive."):(this.log_("Closing unhealthy connection after timeout."),this.close()))},Math.floor(a)))}nextTransportId_(){return"c:"+this.id+":"+this.connectionCount++}disconnReceiver_(e){return n=>{e===this.conn_?this.onConnectionLost_(n):e===this.secondaryConn_?(this.log_("Secondary connection lost."),this.onSecondaryConnectionLost_()):this.log_("closing an old connection")}}connReceiver_(e){return n=>{this.state_!==2&&(e===this.rx_?this.onPrimaryMessageReceived_(n):e===this.secondaryConn_?this.onSecondaryMessageReceived_(n):this.log_("message on old connection"))}}sendRequest(e){const n={t:"d",d:e};this.sendData_(n)}tryCleanupConnection(){this.tx_===this.secondaryConn_&&this.rx_===this.secondaryConn_&&(this.log_("cleaning up and promoting a connection: "+this.secondaryConn_.connId),this.conn_=this.secondaryConn_,this.secondaryConn_=null)}onSecondaryControl_(e){if(Qc in e){const n=e[Qc];n===Tg?this.upgradeIfSecondaryHealthy_():n===Sg?(this.log_("Got a reset on secondary, closing it"),this.secondaryConn_.close(),(this.tx_===this.secondaryConn_||this.rx_===this.secondaryConn_)&&this.close()):n===Ig&&(this.log_("got pong on secondary."),this.secondaryResponsesRequired_--,this.upgradeIfSecondaryHealthy_())}}onSecondaryMessageReceived_(e){const n=Fs("t",e),s=Fs("d",e);if(n==="c")this.onSecondaryControl_(s);else if(n==="d")this.pendingDataMessages.push(s);else throw new Error("Unknown protocol layer: "+n)}upgradeIfSecondaryHealthy_(){this.secondaryResponsesRequired_<=0?(this.log_("Secondary connection is healthy."),this.isHealthy_=!0,this.secondaryConn_.markConnectionHealthy(),this.proceedWithUpgrade_()):(this.log_("sending ping on secondary."),this.secondaryConn_.send({t:"c",d:{t:Ng,d:{}}}))}proceedWithUpgrade_(){this.secondaryConn_.start(),this.log_("sending client ack on secondary"),this.secondaryConn_.send({t:"c",d:{t:Tg,d:{}}}),this.log_("Ending transmission on primary"),this.conn_.send({t:"c",d:{t:Rg,d:{}}}),this.tx_=this.secondaryConn_,this.tryCleanupConnection()}onPrimaryMessageReceived_(e){const n=Fs("t",e),s=Fs("d",e);n==="c"?this.onControl_(s):n==="d"&&this.onDataMessage_(s)}onDataMessage_(e){this.onPrimaryResponse_(),this.onMessage_(e)}onPrimaryResponse_(){this.isHealthy_||(this.primaryResponsesRequired_--,this.primaryResponsesRequired_<=0&&(this.log_("Primary connection is healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()))}onControl_(e){const n=Fs(Qc,e);if(Cg in e){const s=e[Cg];if(n===nC){const a=Object.assign({},s);this.repoInfo_.isUsingEmulator&&(a.h=this.repoInfo_.host),this.onHandshake_(a)}else if(n===Rg){this.log_("recvd end transmission on primary"),this.rx_=this.secondaryConn_;for(let a=0;a<this.pendingDataMessages.length;++a)this.onDataMessage_(this.pendingDataMessages[a]);this.pendingDataMessages=[],this.tryCleanupConnection()}else n===eC?this.onConnectionShutdown_(s):n===Sg?this.onReset_(s):n===tC?_d("Server Error: "+s):n===Ig?(this.log_("got pong on primary."),this.onPrimaryResponse_(),this.sendPingOnPrimaryIfNecessary_()):_d("Unknown control packet command: "+n)}}onHandshake_(e){const n=e.ts,s=e.v,a=e.h;this.sessionId=e.s,this.repoInfo_.host=a,this.state_===0&&(this.conn_.start(),this.onConnectionEstablished_(this.conn_,n),Qd!==s&&rt("Protocol version mismatch detected"),this.tryStartUpgrade_())}tryStartUpgrade_(){const e=this.transportManager_.upgradeTransport();e&&this.startUpgrade_(e)}startUpgrade_(e){this.secondaryConn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,this.sessionId),this.secondaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const n=this.connReceiver_(this.secondaryConn_),s=this.disconnReceiver_(this.secondaryConn_);this.secondaryConn_.open(n,s),Hs(()=>{this.secondaryConn_&&(this.log_("Timed out trying to upgrade."),this.secondaryConn_.close())},Math.floor(YE))}onReset_(e){this.log_("Reset packet received.  New host: "+e),this.repoInfo_.host=e,this.state_===1?this.close():(this.closeConnections_(),this.start_())}onConnectionEstablished_(e,n){this.log_("Realtime connection established."),this.conn_=e,this.state_=1,this.onReady_&&(this.onReady_(n,this.sessionId),this.onReady_=null),this.primaryResponsesRequired_===0?(this.log_("Primary connection is healthy."),this.isHealthy_=!0):Hs(()=>{this.sendPingOnPrimaryIfNecessary_()},Math.floor(XE))}sendPingOnPrimaryIfNecessary_(){!this.isHealthy_&&this.state_===1&&(this.log_("sending ping on primary."),this.sendData_({t:"c",d:{t:Ng,d:{}}}))}onSecondaryConnectionLost_(){const e=this.secondaryConn_;this.secondaryConn_=null,(this.tx_===e||this.rx_===e)&&this.close()}onConnectionLost_(e){this.conn_=null,!e&&this.state_===0?(this.log_("Realtime connection failed."),this.repoInfo_.isCacheableHost()&&(Ur.remove("host:"+this.repoInfo_.host),this.repoInfo_.internalHost=this.repoInfo_.host)):this.state_===1&&this.log_("Realtime connection lost."),this.close()}onConnectionShutdown_(e){this.log_("Connection shutdown command received. Shutting down..."),this.onKill_&&(this.onKill_(e),this.onKill_=null),this.onDisconnect_=null,this.close()}sendData_(e){if(this.state_!==1)throw"Connection is not connected";this.tx_.send(e)}close(){this.state_!==2&&(this.log_("Closing realtime connection."),this.state_=2,this.closeConnections_(),this.onDisconnect_&&(this.onDisconnect_(),this.onDisconnect_=null))}closeConnections_(){this.log_("Shutting down all connections"),this.conn_&&(this.conn_.close(),this.conn_=null),this.secondaryConn_&&(this.secondaryConn_.close(),this.secondaryConn_=null),this.healthyTimeout_&&(clearTimeout(this.healthyTimeout_),this.healthyTimeout_=null)}}/**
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
 */class gy{put(e,n,s,a){}merge(e,n,s,a){}refreshAuthToken(e){}refreshAppCheckToken(e){}onDisconnectPut(e,n,s){}onDisconnectMerge(e,n,s){}onDisconnectCancel(e,n){}reportStats(e){}}/**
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
 */class _y{constructor(e){this.allowedEvents_=e,this.listeners_={},M(Array.isArray(e)&&e.length>0,"Requires a non-empty array")}trigger(e,...n){if(Array.isArray(this.listeners_[e])){const s=[...this.listeners_[e]];for(let a=0;a<s.length;a++)s[a].callback.apply(s[a].context,n)}}on(e,n,s){this.validateEventType_(e),this.listeners_[e]=this.listeners_[e]||[],this.listeners_[e].push({callback:n,context:s});const a=this.getInitialEvent(e);a&&n.apply(s,a)}off(e,n,s){this.validateEventType_(e);const a=this.listeners_[e]||[];for(let l=0;l<a.length;l++)if(a[l].callback===n&&(!s||s===a[l].context)){a.splice(l,1);return}}validateEventType_(e){M(this.allowedEvents_.find(n=>n===e),"Unknown event: "+e)}}/**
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
 */class Ga extends _y{static getInstance(){return new Ga}constructor(){super(["online"]),this.online_=!0,typeof window<"u"&&typeof window.addEventListener<"u"&&!Hd()&&(window.addEventListener("online",()=>{this.online_||(this.online_=!0,this.trigger("online",!0))},!1),window.addEventListener("offline",()=>{this.online_&&(this.online_=!1,this.trigger("online",!1))},!1))}getInitialEvent(e){return M(e==="online","Unknown event type: "+e),[this.online_]}currentlyOnline(){return this.online_}}/**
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
 */const Pg=32,Ag=768;class he{constructor(e,n){if(n===void 0){this.pieces_=e.split("/");let s=0;for(let a=0;a<this.pieces_.length;a++)this.pieces_[a].length>0&&(this.pieces_[s]=this.pieces_[a],s++);this.pieces_.length=s,this.pieceNum_=0}else this.pieces_=e,this.pieceNum_=n}toString(){let e="";for(let n=this.pieceNum_;n<this.pieces_.length;n++)this.pieces_[n]!==""&&(e+="/"+this.pieces_[n]);return e||"/"}}function ue(){return new he("")}function J(t){return t.pieceNum_>=t.pieces_.length?null:t.pieces_[t.pieceNum_]}function mr(t){return t.pieces_.length-t.pieceNum_}function _e(t){let e=t.pieceNum_;return e<t.pieces_.length&&e++,new he(t.pieces_,e)}function Jd(t){return t.pieceNum_<t.pieces_.length?t.pieces_[t.pieces_.length-1]:null}function iC(t){let e="";for(let n=t.pieceNum_;n<t.pieces_.length;n++)t.pieces_[n]!==""&&(e+="/"+encodeURIComponent(String(t.pieces_[n])));return e||"/"}function Js(t,e=0){return t.pieces_.slice(t.pieceNum_+e)}function yy(t){if(t.pieceNum_>=t.pieces_.length)return null;const e=[];for(let n=t.pieceNum_;n<t.pieces_.length-1;n++)e.push(t.pieces_[n]);return new he(e,0)}function Te(t,e){const n=[];for(let s=t.pieceNum_;s<t.pieces_.length;s++)n.push(t.pieces_[s]);if(e instanceof he)for(let s=e.pieceNum_;s<e.pieces_.length;s++)n.push(e.pieces_[s]);else{const s=e.split("/");for(let a=0;a<s.length;a++)s[a].length>0&&n.push(s[a])}return new he(n,0)}function Z(t){return t.pieceNum_>=t.pieces_.length}function lt(t,e){const n=J(t),s=J(e);if(n===null)return e;if(n===s)return lt(_e(t),_e(e));throw new Error("INTERNAL ERROR: innerPath ("+e+") is not within outerPath ("+t+")")}function sC(t,e){const n=Js(t,0),s=Js(e,0);for(let a=0;a<n.length&&a<s.length;a++){const l=ti(n[a],s[a]);if(l!==0)return l}return n.length===s.length?0:n.length<s.length?-1:1}function Zd(t,e){if(mr(t)!==mr(e))return!1;for(let n=t.pieceNum_,s=e.pieceNum_;n<=t.pieces_.length;n++,s++)if(t.pieces_[n]!==e.pieces_[s])return!1;return!0}function zt(t,e){let n=t.pieceNum_,s=e.pieceNum_;if(mr(t)>mr(e))return!1;for(;n<t.pieces_.length;){if(t.pieces_[n]!==e.pieces_[s])return!1;++n,++s}return!0}class oC{constructor(e,n){this.errorPrefix_=n,this.parts_=Js(e,0),this.byteLength_=Math.max(1,this.parts_.length);for(let s=0;s<this.parts_.length;s++)this.byteLength_+=fl(this.parts_[s]);vy(this)}}function aC(t,e){t.parts_.length>0&&(t.byteLength_+=1),t.parts_.push(e),t.byteLength_+=fl(e),vy(t)}function lC(t){const e=t.parts_.pop();t.byteLength_-=fl(e),t.parts_.length>0&&(t.byteLength_-=1)}function vy(t){if(t.byteLength_>Ag)throw new Error(t.errorPrefix_+"has a key path longer than "+Ag+" bytes ("+t.byteLength_+").");if(t.parts_.length>Pg)throw new Error(t.errorPrefix_+"path specified exceeds the maximum depth that can be written ("+Pg+") or object contains a cycle "+Fr(t))}function Fr(t){return t.parts_.length===0?"":"in property '"+t.parts_.join(".")+"'"}/**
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
 */class eh extends _y{static getInstance(){return new eh}constructor(){super(["visible"]);let e,n;typeof document<"u"&&typeof document.addEventListener<"u"&&(typeof document.hidden<"u"?(n="visibilitychange",e="hidden"):typeof document.mozHidden<"u"?(n="mozvisibilitychange",e="mozHidden"):typeof document.msHidden<"u"?(n="msvisibilitychange",e="msHidden"):typeof document.webkitHidden<"u"&&(n="webkitvisibilitychange",e="webkitHidden")),this.visible_=!0,n&&document.addEventListener(n,()=>{const s=!document[e];s!==this.visible_&&(this.visible_=s,this.trigger("visible",s))},!1)}getInitialEvent(e){return M(e==="visible","Unknown event type: "+e),[this.visible_]}}/**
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
 */const Us=1e3,uC=300*1e3,xg=30*1e3,cC=1.3,dC=3e4,hC="server_kill",Og=3;class Bt extends gy{constructor(e,n,s,a,l,c,f,p){if(super(),this.repoInfo_=e,this.applicationId_=n,this.onDataUpdate_=s,this.onConnectStatus_=a,this.onServerInfoUpdate_=l,this.authTokenProvider_=c,this.appCheckTokenProvider_=f,this.authOverride_=p,this.id=Bt.nextPersistentConnectionId_++,this.log_=lo("p:"+this.id+":"),this.interruptReasons_={},this.listens=new Map,this.outstandingPuts_=[],this.outstandingGets_=[],this.outstandingPutCount_=0,this.outstandingGetCount_=0,this.onDisconnectRequestQueue_=[],this.connected_=!1,this.reconnectDelay_=Us,this.maxReconnectDelay_=uC,this.securityDebugCallback_=null,this.lastSessionId=null,this.establishConnectionTimer_=null,this.visible_=!1,this.requestCBHash_={},this.requestNumber_=0,this.realtime_=null,this.authToken_=null,this.appCheckToken_=null,this.forceTokenRefresh_=!1,this.invalidAuthTokenCount_=0,this.invalidAppCheckTokenCount_=0,this.firstConnection_=!0,this.lastConnectionAttemptTime_=null,this.lastConnectionEstablishedTime_=null,p)throw new Error("Auth override specified in options, but not supported on non Node.js platforms");eh.getInstance().on("visible",this.onVisible_,this),e.host.indexOf("fblocal")===-1&&Ga.getInstance().on("online",this.onOnline_,this)}sendRequest(e,n,s){const a=++this.requestNumber_,l={r:a,a:e,b:n};this.log_(je(l)),M(this.connected_,"sendRequest call when we're not connected not allowed."),this.realtime_.sendRequest(l),s&&(this.requestCBHash_[a]=s)}get(e){this.initConnection_();const n=new Pt,a={action:"g",request:{p:e._path.toString(),q:e._queryObject},onComplete:c=>{const f=c.d;c.s==="ok"?n.resolve(f):n.reject(f)}};this.outstandingGets_.push(a),this.outstandingGetCount_++;const l=this.outstandingGets_.length-1;return this.connected_&&this.sendGet_(l),n.promise}listen(e,n,s,a){this.initConnection_();const l=e._queryIdentifier,c=e._path.toString();this.log_("Listen called for "+c+" "+l),this.listens.has(c)||this.listens.set(c,new Map),M(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"listen() called for non-default but complete query"),M(!this.listens.get(c).has(l),"listen() called twice for same path/queryId.");const f={onComplete:a,hashFn:n,query:e,tag:s};this.listens.get(c).set(l,f),this.connected_&&this.sendListen_(f)}sendGet_(e){const n=this.outstandingGets_[e];this.sendRequest("g",n.request,s=>{delete this.outstandingGets_[e],this.outstandingGetCount_--,this.outstandingGetCount_===0&&(this.outstandingGets_=[]),n.onComplete&&n.onComplete(s)})}sendListen_(e){const n=e.query,s=n._path.toString(),a=n._queryIdentifier;this.log_("Listen on "+s+" for "+a);const l={p:s},c="q";e.tag&&(l.q=n._queryObject,l.t=e.tag),l.h=e.hashFn(),this.sendRequest(c,l,f=>{const p=f.d,g=f.s;Bt.warnOnListenWarnings_(p,n),(this.listens.get(s)&&this.listens.get(s).get(a))===e&&(this.log_("listen response",f),g!=="ok"&&this.removeListen_(s,a),e.onComplete&&e.onComplete(g,p))})}static warnOnListenWarnings_(e,n){if(e&&typeof e=="object"&&sn(e,"w")){const s=jr(e,"w");if(Array.isArray(s)&&~s.indexOf("no_index")){const a='".indexOn": "'+n._queryParams.getIndex().toString()+'"',l=n._path.toString();rt(`Using an unspecified index. Your data will be downloaded and filtered on the client. Consider adding ${a} at ${l} to your security rules for better performance.`)}}}refreshAuthToken(e){this.authToken_=e,this.log_("Auth token refreshed"),this.authToken_?this.tryAuth():this.connected_&&this.sendRequest("unauth",{},()=>{}),this.reduceReconnectDelayIfAdminCredential_(e)}reduceReconnectDelayIfAdminCredential_(e){(e&&e.length===40||ok(e))&&(this.log_("Admin auth credential detected.  Reducing max reconnect time."),this.maxReconnectDelay_=xg)}refreshAppCheckToken(e){this.appCheckToken_=e,this.log_("App check token refreshed"),this.appCheckToken_?this.tryAppCheck():this.connected_&&this.sendRequest("unappeck",{},()=>{})}tryAuth(){if(this.connected_&&this.authToken_){const e=this.authToken_,n=sk(e)?"auth":"gauth",s={cred:e};this.authOverride_===null?s.noauth=!0:typeof this.authOverride_=="object"&&(s.authvar=this.authOverride_),this.sendRequest(n,s,a=>{const l=a.s,c=a.d||"error";this.authToken_===e&&(l==="ok"?this.invalidAuthTokenCount_=0:this.onAuthRevoked_(l,c))})}}tryAppCheck(){this.connected_&&this.appCheckToken_&&this.sendRequest("appcheck",{token:this.appCheckToken_},e=>{const n=e.s,s=e.d||"error";n==="ok"?this.invalidAppCheckTokenCount_=0:this.onAppCheckRevoked_(n,s)})}unlisten(e,n){const s=e._path.toString(),a=e._queryIdentifier;this.log_("Unlisten called for "+s+" "+a),M(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"unlisten() called for non-default but complete query"),this.removeListen_(s,a)&&this.connected_&&this.sendUnlisten_(s,a,e._queryObject,n)}sendUnlisten_(e,n,s,a){this.log_("Unlisten on "+e+" for "+n);const l={p:e},c="n";a&&(l.q=s,l.t=a),this.sendRequest(c,l)}onDisconnectPut(e,n,s){this.initConnection_(),this.connected_?this.sendOnDisconnect_("o",e,n,s):this.onDisconnectRequestQueue_.push({pathString:e,action:"o",data:n,onComplete:s})}onDisconnectMerge(e,n,s){this.initConnection_(),this.connected_?this.sendOnDisconnect_("om",e,n,s):this.onDisconnectRequestQueue_.push({pathString:e,action:"om",data:n,onComplete:s})}onDisconnectCancel(e,n){this.initConnection_(),this.connected_?this.sendOnDisconnect_("oc",e,null,n):this.onDisconnectRequestQueue_.push({pathString:e,action:"oc",data:null,onComplete:n})}sendOnDisconnect_(e,n,s,a){const l={p:n,d:s};this.log_("onDisconnect "+e,l),this.sendRequest(e,l,c=>{a&&setTimeout(()=>{a(c.s,c.d)},Math.floor(0))})}put(e,n,s,a){this.putInternal("p",e,n,s,a)}merge(e,n,s,a){this.putInternal("m",e,n,s,a)}putInternal(e,n,s,a,l){this.initConnection_();const c={p:n,d:s};l!==void 0&&(c.h=l),this.outstandingPuts_.push({action:e,request:c,onComplete:a}),this.outstandingPutCount_++;const f=this.outstandingPuts_.length-1;this.connected_?this.sendPut_(f):this.log_("Buffering put: "+n)}sendPut_(e){const n=this.outstandingPuts_[e].action,s=this.outstandingPuts_[e].request,a=this.outstandingPuts_[e].onComplete;this.outstandingPuts_[e].queued=this.connected_,this.sendRequest(n,s,l=>{this.log_(n+" response",l),delete this.outstandingPuts_[e],this.outstandingPutCount_--,this.outstandingPutCount_===0&&(this.outstandingPuts_=[]),a&&a(l.s,l.d)})}reportStats(e){if(this.connected_){const n={c:e};this.log_("reportStats",n),this.sendRequest("s",n,s=>{if(s.s!=="ok"){const l=s.d;this.log_("reportStats","Error sending stats: "+l)}})}}onDataMessage_(e){if("r"in e){this.log_("from server: "+je(e));const n=e.r,s=this.requestCBHash_[n];s&&(delete this.requestCBHash_[n],s(e.b))}else{if("error"in e)throw"A server-side error has occurred: "+e.error;"a"in e&&this.onDataPush_(e.a,e.b)}}onDataPush_(e,n){this.log_("handleServerMessage",e,n),e==="d"?this.onDataUpdate_(n.p,n.d,!1,n.t):e==="m"?this.onDataUpdate_(n.p,n.d,!0,n.t):e==="c"?this.onListenRevoked_(n.p,n.q):e==="ac"?this.onAuthRevoked_(n.s,n.d):e==="apc"?this.onAppCheckRevoked_(n.s,n.d):e==="sd"?this.onSecurityDebugPacket_(n):_d("Unrecognized action received from server: "+je(e)+`
Are you using the latest client?`)}onReady_(e,n){this.log_("connection ready"),this.connected_=!0,this.lastConnectionEstablishedTime_=new Date().getTime(),this.handleTimestamp_(e),this.lastSessionId=n,this.firstConnection_&&this.sendConnectStats_(),this.restoreState_(),this.firstConnection_=!1,this.onConnectStatus_(!0)}scheduleConnect_(e){M(!this.realtime_,"Scheduling a connect when we're already connected/ing?"),this.establishConnectionTimer_&&clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=setTimeout(()=>{this.establishConnectionTimer_=null,this.establishConnection_()},Math.floor(e))}initConnection_(){!this.realtime_&&this.firstConnection_&&this.scheduleConnect_(0)}onVisible_(e){e&&!this.visible_&&this.reconnectDelay_===this.maxReconnectDelay_&&(this.log_("Window became visible.  Reducing delay."),this.reconnectDelay_=Us,this.realtime_||this.scheduleConnect_(0)),this.visible_=e}onOnline_(e){e?(this.log_("Browser went online."),this.reconnectDelay_=Us,this.realtime_||this.scheduleConnect_(0)):(this.log_("Browser went offline.  Killing connection."),this.realtime_&&this.realtime_.close())}onRealtimeDisconnect_(){if(this.log_("data client disconnected"),this.connected_=!1,this.realtime_=null,this.cancelSentTransactions_(),this.requestCBHash_={},this.shouldReconnect_()){this.visible_?this.lastConnectionEstablishedTime_&&(new Date().getTime()-this.lastConnectionEstablishedTime_>dC&&(this.reconnectDelay_=Us),this.lastConnectionEstablishedTime_=null):(this.log_("Window isn't visible.  Delaying reconnect."),this.reconnectDelay_=this.maxReconnectDelay_,this.lastConnectionAttemptTime_=new Date().getTime());const e=Math.max(0,new Date().getTime()-this.lastConnectionAttemptTime_);let n=Math.max(0,this.reconnectDelay_-e);n=Math.random()*n,this.log_("Trying to reconnect in "+n+"ms"),this.scheduleConnect_(n),this.reconnectDelay_=Math.min(this.maxReconnectDelay_,this.reconnectDelay_*cC)}this.onConnectStatus_(!1)}async establishConnection_(){if(this.shouldReconnect_()){this.log_("Making a connection attempt"),this.lastConnectionAttemptTime_=new Date().getTime(),this.lastConnectionEstablishedTime_=null;const e=this.onDataMessage_.bind(this),n=this.onReady_.bind(this),s=this.onRealtimeDisconnect_.bind(this),a=this.id+":"+Bt.nextConnectionId_++,l=this.lastSessionId;let c=!1,f=null;const p=function(){f?f.close():(c=!0,s())},g=function(v){M(f,"sendRequest call when we're not connected not allowed."),f.sendRequest(v)};this.realtime_={close:p,sendRequest:g};const y=this.forceTokenRefresh_;this.forceTokenRefresh_=!1;try{const[v,w]=await Promise.all([this.authTokenProvider_.getToken(y),this.appCheckTokenProvider_.getToken(y)]);c?Qe("getToken() completed but was canceled"):(Qe("getToken() completed. Creating connection."),this.authToken_=v&&v.accessToken,this.appCheckToken_=w&&w.token,f=new rC(a,this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,e,n,s,N=>{rt(N+" ("+this.repoInfo_.toString()+")"),this.interrupt(hC)},l))}catch(v){this.log_("Failed to get token: "+v),c||(this.repoInfo_.nodeAdmin&&rt(v),p())}}}interrupt(e){Qe("Interrupting connection for reason: "+e),this.interruptReasons_[e]=!0,this.realtime_?this.realtime_.close():(this.establishConnectionTimer_&&(clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=null),this.connected_&&this.onRealtimeDisconnect_())}resume(e){Qe("Resuming connection for reason: "+e),delete this.interruptReasons_[e],$a(this.interruptReasons_)&&(this.reconnectDelay_=Us,this.realtime_||this.scheduleConnect_(0))}handleTimestamp_(e){const n=e-new Date().getTime();this.onServerInfoUpdate_({serverTimeOffset:n})}cancelSentTransactions_(){for(let e=0;e<this.outstandingPuts_.length;e++){const n=this.outstandingPuts_[e];n&&"h"in n.request&&n.queued&&(n.onComplete&&n.onComplete("disconnect"),delete this.outstandingPuts_[e],this.outstandingPutCount_--)}this.outstandingPutCount_===0&&(this.outstandingPuts_=[])}onListenRevoked_(e,n){let s;n?s=n.map(l=>Gd(l)).join("$"):s="default";const a=this.removeListen_(e,s);a&&a.onComplete&&a.onComplete("permission_denied")}removeListen_(e,n){const s=new he(e).toString();let a;if(this.listens.has(s)){const l=this.listens.get(s);a=l.get(n),l.delete(n),l.size===0&&this.listens.delete(s)}else a=void 0;return a}onAuthRevoked_(e,n){Qe("Auth token revoked: "+e+"/"+n),this.authToken_=null,this.forceTokenRefresh_=!0,this.realtime_.close(),(e==="invalid_token"||e==="permission_denied")&&(this.invalidAuthTokenCount_++,this.invalidAuthTokenCount_>=Og&&(this.reconnectDelay_=xg,this.authTokenProvider_.notifyForInvalidToken()))}onAppCheckRevoked_(e,n){Qe("App check token revoked: "+e+"/"+n),this.appCheckToken_=null,this.forceTokenRefresh_=!0,(e==="invalid_token"||e==="permission_denied")&&(this.invalidAppCheckTokenCount_++,this.invalidAppCheckTokenCount_>=Og&&this.appCheckTokenProvider_.notifyForInvalidToken())}onSecurityDebugPacket_(e){this.securityDebugCallback_?this.securityDebugCallback_(e):"msg"in e&&console.log("FIREBASE: "+e.msg.replace(`
`,`
FIREBASE: `))}restoreState_(){this.tryAuth(),this.tryAppCheck();for(const e of this.listens.values())for(const n of e.values())this.sendListen_(n);for(let e=0;e<this.outstandingPuts_.length;e++)this.outstandingPuts_[e]&&this.sendPut_(e);for(;this.onDisconnectRequestQueue_.length;){const e=this.onDisconnectRequestQueue_.shift();this.sendOnDisconnect_(e.action,e.pathString,e.data,e.onComplete)}for(let e=0;e<this.outstandingGets_.length;e++)this.outstandingGets_[e]&&this.sendGet_(e)}sendConnectStats_(){const e={};let n="js";e["sdk."+n+"."+K_.replace(/\./g,"-")]=1,Hd()?e["framework.cordova"]=1:U_()&&(e["framework.reactnative"]=1),this.reportStats(e)}shouldReconnect_(){const e=Ga.getInstance().currentlyOnline();return $a(this.interruptReasons_)&&e}}Bt.nextPersistentConnectionId_=0;Bt.nextConnectionId_=0;/**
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
 */class gl{getCompare(){return this.compare.bind(this)}indexedValueChanged(e,n){const s=new ne(pr,e),a=new ne(pr,n);return this.compare(s,a)!==0}minPost(){return ne.MIN}}/**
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
 */let ba;class wy extends gl{static get __EMPTY_NODE(){return ba}static set __EMPTY_NODE(e){ba=e}compare(e,n){return ti(e.name,n.name)}isDefinedOn(e){throw Hi("KeyIndex.isDefinedOn not expected to be called.")}indexedValueChanged(e,n){return!1}minPost(){return ne.MIN}maxPost(){return new ne(Dn,ba)}makePost(e,n){return M(typeof e=="string","KeyIndex indexValue must always be a string."),new ne(e,ba)}toString(){return".key"}}const pn=new wy;/**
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
 */class Da{constructor(e,n,s,a,l=null){this.isReverse_=a,this.resultGenerator_=l,this.nodeStack_=[];let c=1;for(;!e.isEmpty();)if(e=e,c=n?s(e.key,n):1,a&&(c*=-1),c<0)this.isReverse_?e=e.left:e=e.right;else if(c===0){this.nodeStack_.push(e);break}else this.nodeStack_.push(e),this.isReverse_?e=e.right:e=e.left}getNext(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_.pop(),n;if(this.resultGenerator_?n=this.resultGenerator_(e.key,e.value):n={key:e.key,value:e.value},this.isReverse_)for(e=e.left;!e.isEmpty();)this.nodeStack_.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack_.push(e),e=e.left;return n}hasNext(){return this.nodeStack_.length>0}peek(){if(this.nodeStack_.length===0)return null;const e=this.nodeStack_[this.nodeStack_.length-1];return this.resultGenerator_?this.resultGenerator_(e.key,e.value):{key:e.key,value:e.value}}}class Ge{constructor(e,n,s,a,l){this.key=e,this.value=n,this.color=s??Ge.RED,this.left=a??vt.EMPTY_NODE,this.right=l??vt.EMPTY_NODE}copy(e,n,s,a,l){return new Ge(e??this.key,n??this.value,s??this.color,a??this.left,l??this.right)}count(){return this.left.count()+1+this.right.count()}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||!!e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min_(){return this.left.isEmpty()?this:this.left.min_()}minKey(){return this.min_().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,n,s){let a=this;const l=s(e,a.key);return l<0?a=a.copy(null,null,null,a.left.insert(e,n,s),null):l===0?a=a.copy(null,n,null,null,null):a=a.copy(null,null,null,null,a.right.insert(e,n,s)),a.fixUp_()}removeMin_(){if(this.left.isEmpty())return vt.EMPTY_NODE;let e=this;return!e.left.isRed_()&&!e.left.left.isRed_()&&(e=e.moveRedLeft_()),e=e.copy(null,null,null,e.left.removeMin_(),null),e.fixUp_()}remove(e,n){let s,a;if(s=this,n(e,s.key)<0)!s.left.isEmpty()&&!s.left.isRed_()&&!s.left.left.isRed_()&&(s=s.moveRedLeft_()),s=s.copy(null,null,null,s.left.remove(e,n),null);else{if(s.left.isRed_()&&(s=s.rotateRight_()),!s.right.isEmpty()&&!s.right.isRed_()&&!s.right.left.isRed_()&&(s=s.moveRedRight_()),n(e,s.key)===0){if(s.right.isEmpty())return vt.EMPTY_NODE;a=s.right.min_(),s=s.copy(a.key,a.value,null,null,s.right.removeMin_())}s=s.copy(null,null,null,null,s.right.remove(e,n))}return s.fixUp_()}isRed_(){return this.color}fixUp_(){let e=this;return e.right.isRed_()&&!e.left.isRed_()&&(e=e.rotateLeft_()),e.left.isRed_()&&e.left.left.isRed_()&&(e=e.rotateRight_()),e.left.isRed_()&&e.right.isRed_()&&(e=e.colorFlip_()),e}moveRedLeft_(){let e=this.colorFlip_();return e.right.left.isRed_()&&(e=e.copy(null,null,null,null,e.right.rotateRight_()),e=e.rotateLeft_(),e=e.colorFlip_()),e}moveRedRight_(){let e=this.colorFlip_();return e.left.left.isRed_()&&(e=e.rotateRight_(),e=e.colorFlip_()),e}rotateLeft_(){const e=this.copy(null,null,Ge.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight_(){const e=this.copy(null,null,Ge.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip_(){const e=this.left.copy(null,null,!this.left.color,null,null),n=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,n)}checkMaxDepth_(){const e=this.check_();return Math.pow(2,e)<=this.count()+1}check_(){if(this.isRed_()&&this.left.isRed_())throw new Error("Red node has red child("+this.key+","+this.value+")");if(this.right.isRed_())throw new Error("Right child of ("+this.key+","+this.value+") is red");const e=this.left.check_();if(e!==this.right.check_())throw new Error("Black depths differ");return e+(this.isRed_()?0:1)}}Ge.RED=!0;Ge.BLACK=!1;class fC{copy(e,n,s,a,l){return this}insert(e,n,s){return new Ge(e,n,null)}remove(e,n){return this}count(){return 0}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}check_(){return 0}isRed_(){return!1}}class vt{constructor(e,n=vt.EMPTY_NODE){this.comparator_=e,this.root_=n}insert(e,n){return new vt(this.comparator_,this.root_.insert(e,n,this.comparator_).copy(null,null,Ge.BLACK,null,null))}remove(e){return new vt(this.comparator_,this.root_.remove(e,this.comparator_).copy(null,null,Ge.BLACK,null,null))}get(e){let n,s=this.root_;for(;!s.isEmpty();){if(n=this.comparator_(e,s.key),n===0)return s.value;n<0?s=s.left:n>0&&(s=s.right)}return null}getPredecessorKey(e){let n,s=this.root_,a=null;for(;!s.isEmpty();)if(n=this.comparator_(e,s.key),n===0){if(s.left.isEmpty())return a?a.key:null;for(s=s.left;!s.right.isEmpty();)s=s.right;return s.key}else n<0?s=s.left:n>0&&(a=s,s=s.right);throw new Error("Attempted to find predecessor key for a nonexistent key.  What gives?")}isEmpty(){return this.root_.isEmpty()}count(){return this.root_.count()}minKey(){return this.root_.minKey()}maxKey(){return this.root_.maxKey()}inorderTraversal(e){return this.root_.inorderTraversal(e)}reverseTraversal(e){return this.root_.reverseTraversal(e)}getIterator(e){return new Da(this.root_,null,this.comparator_,!1,e)}getIteratorFrom(e,n){return new Da(this.root_,e,this.comparator_,!1,n)}getReverseIteratorFrom(e,n){return new Da(this.root_,e,this.comparator_,!0,n)}getReverseIterator(e){return new Da(this.root_,null,this.comparator_,!0,e)}}vt.EMPTY_NODE=new fC;/**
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
 */function pC(t,e){return ti(t.name,e.name)}function th(t,e){return ti(t,e)}/**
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
 */let vd;function mC(t){vd=t}const ky=function(t){return typeof t=="number"?"number:"+Z_(t):"string:"+t},Ey=function(t){if(t.isLeafNode()){const e=t.val();M(typeof e=="string"||typeof e=="number"||typeof e=="object"&&sn(e,".sv"),"Priority must be a string or number.")}else M(t===vd||t.isEmpty(),"priority of unexpected type.");M(t===vd||t.getPriority().isEmpty(),"Priority nodes can't have a priority of their own.")};/**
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
 */let Mg;class Ke{static set __childrenNodeConstructor(e){Mg=e}static get __childrenNodeConstructor(){return Mg}constructor(e,n=Ke.__childrenNodeConstructor.EMPTY_NODE){this.value_=e,this.priorityNode_=n,this.lazyHash_=null,M(this.value_!==void 0&&this.value_!==null,"LeafNode shouldn't be created with null/undefined value."),Ey(this.priorityNode_)}isLeafNode(){return!0}getPriority(){return this.priorityNode_}updatePriority(e){return new Ke(this.value_,e)}getImmediateChild(e){return e===".priority"?this.priorityNode_:Ke.__childrenNodeConstructor.EMPTY_NODE}getChild(e){return Z(e)?this:J(e)===".priority"?this.priorityNode_:Ke.__childrenNodeConstructor.EMPTY_NODE}hasChild(){return!1}getPredecessorChildName(e,n){return null}updateImmediateChild(e,n){return e===".priority"?this.updatePriority(n):n.isEmpty()&&e!==".priority"?this:Ke.__childrenNodeConstructor.EMPTY_NODE.updateImmediateChild(e,n).updatePriority(this.priorityNode_)}updateChild(e,n){const s=J(e);return s===null?n:n.isEmpty()&&s!==".priority"?this:(M(s!==".priority"||mr(e)===1,".priority must be the last token in a path"),this.updateImmediateChild(s,Ke.__childrenNodeConstructor.EMPTY_NODE.updateChild(_e(e),n)))}isEmpty(){return!1}numChildren(){return 0}forEachChild(e,n){return!1}val(e){return e&&!this.getPriority().isEmpty()?{".value":this.getValue(),".priority":this.getPriority().val()}:this.getValue()}hash(){if(this.lazyHash_===null){let e="";this.priorityNode_.isEmpty()||(e+="priority:"+ky(this.priorityNode_.val())+":");const n=typeof this.value_;e+=n+":",n==="number"?e+=Z_(this.value_):e+=this.value_,this.lazyHash_=Y_(e)}return this.lazyHash_}getValue(){return this.value_}compareTo(e){return e===Ke.__childrenNodeConstructor.EMPTY_NODE?1:e instanceof Ke.__childrenNodeConstructor?-1:(M(e.isLeafNode(),"Unknown node type"),this.compareToLeafNode_(e))}compareToLeafNode_(e){const n=typeof e.value_,s=typeof this.value_,a=Ke.VALUE_TYPE_ORDER.indexOf(n),l=Ke.VALUE_TYPE_ORDER.indexOf(s);return M(a>=0,"Unknown leaf type: "+n),M(l>=0,"Unknown leaf type: "+s),a===l?s==="object"?0:this.value_<e.value_?-1:this.value_===e.value_?0:1:l-a}withIndex(){return this}isIndexed(){return!0}equals(e){if(e===this)return!0;if(e.isLeafNode()){const n=e;return this.value_===n.value_&&this.priorityNode_.equals(n.priorityNode_)}else return!1}}Ke.VALUE_TYPE_ORDER=["object","boolean","number","string"];/**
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
 */let Cy,Sy;function gC(t){Cy=t}function _C(t){Sy=t}class yC extends gl{compare(e,n){const s=e.node.getPriority(),a=n.node.getPriority(),l=s.compareTo(a);return l===0?ti(e.name,n.name):l}isDefinedOn(e){return!e.getPriority().isEmpty()}indexedValueChanged(e,n){return!e.getPriority().equals(n.getPriority())}minPost(){return ne.MIN}maxPost(){return new ne(Dn,new Ke("[PRIORITY-POST]",Sy))}makePost(e,n){const s=Cy(e);return new ne(n,new Ke("[PRIORITY-POST]",s))}toString(){return".priority"}}const ke=new yC;/**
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
 */const vC=Math.log(2);class wC{constructor(e){const n=l=>parseInt(Math.log(l)/vC,10),s=l=>parseInt(Array(l+1).join("1"),2);this.count=n(e+1),this.current_=this.count-1;const a=s(this.count);this.bits_=e+1&a}nextBitIsOne(){const e=!(this.bits_&1<<this.current_);return this.current_--,e}}const Qa=function(t,e,n,s){t.sort(e);const a=function(p,g){const y=g-p;let v,w;if(y===0)return null;if(y===1)return v=t[p],w=n?n(v):v,new Ge(w,v.node,Ge.BLACK,null,null);{const N=parseInt(y/2,10)+p,D=a(p,N),U=a(N+1,g);return v=t[N],w=n?n(v):v,new Ge(w,v.node,Ge.BLACK,D,U)}},l=function(p){let g=null,y=null,v=t.length;const w=function(D,U){const z=v-D,fe=v;v-=D;const de=a(z+1,fe),ie=t[z],ee=n?n(ie):ie;N(new Ge(ee,ie.node,U,null,de))},N=function(D){g?(g.left=D,g=D):(y=D,g=D)};for(let D=0;D<p.count;++D){const U=p.nextBitIsOne(),z=Math.pow(2,p.count-(D+1));U?w(z,Ge.BLACK):(w(z,Ge.BLACK),w(z,Ge.RED))}return y},c=new wC(t.length),f=l(c);return new vt(s||e,f)};/**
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
 */let Yc;const Ai={};class Pn{static get Default(){return M(Ai&&ke,"ChildrenNode.ts has not been loaded"),Yc=Yc||new Pn({".priority":Ai},{".priority":ke}),Yc}constructor(e,n){this.indexes_=e,this.indexSet_=n}get(e){const n=jr(this.indexes_,e);if(!n)throw new Error("No index defined for "+e);return n instanceof vt?n:null}hasIndex(e){return sn(this.indexSet_,e.toString())}addIndex(e,n){M(e!==pn,"KeyIndex always exists and isn't meant to be added to the IndexMap.");const s=[];let a=!1;const l=n.getIterator(ne.Wrap);let c=l.getNext();for(;c;)a=a||e.isDefinedOn(c.node),s.push(c),c=l.getNext();let f;a?f=Qa(s,e.getCompare()):f=Ai;const p=e.toString(),g=Object.assign({},this.indexSet_);g[p]=e;const y=Object.assign({},this.indexes_);return y[p]=f,new Pn(y,g)}addToIndexes(e,n){const s=qa(this.indexes_,(a,l)=>{const c=jr(this.indexSet_,l);if(M(c,"Missing index implementation for "+l),a===Ai)if(c.isDefinedOn(e.node)){const f=[],p=n.getIterator(ne.Wrap);let g=p.getNext();for(;g;)g.name!==e.name&&f.push(g),g=p.getNext();return f.push(e),Qa(f,c.getCompare())}else return Ai;else{const f=n.get(e.name);let p=a;return f&&(p=p.remove(new ne(e.name,f))),p.insert(e,e.node)}});return new Pn(s,this.indexSet_)}removeFromIndexes(e,n){const s=qa(this.indexes_,a=>{if(a===Ai)return a;{const l=n.get(e.name);return l?a.remove(new ne(e.name,l)):a}});return new Pn(s,this.indexSet_)}}/**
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
 */let zs;class K{static get EMPTY_NODE(){return zs||(zs=new K(new vt(th),null,Pn.Default))}constructor(e,n,s){this.children_=e,this.priorityNode_=n,this.indexMap_=s,this.lazyHash_=null,this.priorityNode_&&Ey(this.priorityNode_),this.children_.isEmpty()&&M(!this.priorityNode_||this.priorityNode_.isEmpty(),"An empty node cannot have a priority")}isLeafNode(){return!1}getPriority(){return this.priorityNode_||zs}updatePriority(e){return this.children_.isEmpty()?this:new K(this.children_,e,this.indexMap_)}getImmediateChild(e){if(e===".priority")return this.getPriority();{const n=this.children_.get(e);return n===null?zs:n}}getChild(e){const n=J(e);return n===null?this:this.getImmediateChild(n).getChild(_e(e))}hasChild(e){return this.children_.get(e)!==null}updateImmediateChild(e,n){if(M(n,"We should always be passing snapshot nodes"),e===".priority")return this.updatePriority(n);{const s=new ne(e,n);let a,l;n.isEmpty()?(a=this.children_.remove(e),l=this.indexMap_.removeFromIndexes(s,this.children_)):(a=this.children_.insert(e,n),l=this.indexMap_.addToIndexes(s,this.children_));const c=a.isEmpty()?zs:this.priorityNode_;return new K(a,c,l)}}updateChild(e,n){const s=J(e);if(s===null)return n;{M(J(e)!==".priority"||mr(e)===1,".priority must be the last token in a path");const a=this.getImmediateChild(s).updateChild(_e(e),n);return this.updateImmediateChild(s,a)}}isEmpty(){return this.children_.isEmpty()}numChildren(){return this.children_.count()}val(e){if(this.isEmpty())return null;const n={};let s=0,a=0,l=!0;if(this.forEachChild(ke,(c,f)=>{n[c]=f.val(e),s++,l&&K.INTEGER_REGEXP_.test(c)?a=Math.max(a,Number(c)):l=!1}),!e&&l&&a<2*s){const c=[];for(const f in n)c[f]=n[f];return c}else return e&&!this.getPriority().isEmpty()&&(n[".priority"]=this.getPriority().val()),n}hash(){if(this.lazyHash_===null){let e="";this.getPriority().isEmpty()||(e+="priority:"+ky(this.getPriority().val())+":"),this.forEachChild(ke,(n,s)=>{const a=s.hash();a!==""&&(e+=":"+n+":"+a)}),this.lazyHash_=e===""?"":Y_(e)}return this.lazyHash_}getPredecessorChildName(e,n,s){const a=this.resolveIndex_(s);if(a){const l=a.getPredecessorKey(new ne(e,n));return l?l.name:null}else return this.children_.getPredecessorKey(e)}getFirstChildName(e){const n=this.resolveIndex_(e);if(n){const s=n.minKey();return s&&s.name}else return this.children_.minKey()}getFirstChild(e){const n=this.getFirstChildName(e);return n?new ne(n,this.children_.get(n)):null}getLastChildName(e){const n=this.resolveIndex_(e);if(n){const s=n.maxKey();return s&&s.name}else return this.children_.maxKey()}getLastChild(e){const n=this.getLastChildName(e);return n?new ne(n,this.children_.get(n)):null}forEachChild(e,n){const s=this.resolveIndex_(e);return s?s.inorderTraversal(a=>n(a.name,a.node)):this.children_.inorderTraversal(n)}getIterator(e){return this.getIteratorFrom(e.minPost(),e)}getIteratorFrom(e,n){const s=this.resolveIndex_(n);if(s)return s.getIteratorFrom(e,a=>a);{const a=this.children_.getIteratorFrom(e.name,ne.Wrap);let l=a.peek();for(;l!=null&&n.compare(l,e)<0;)a.getNext(),l=a.peek();return a}}getReverseIterator(e){return this.getReverseIteratorFrom(e.maxPost(),e)}getReverseIteratorFrom(e,n){const s=this.resolveIndex_(n);if(s)return s.getReverseIteratorFrom(e,a=>a);{const a=this.children_.getReverseIteratorFrom(e.name,ne.Wrap);let l=a.peek();for(;l!=null&&n.compare(l,e)>0;)a.getNext(),l=a.peek();return a}}compareTo(e){return this.isEmpty()?e.isEmpty()?0:-1:e.isLeafNode()||e.isEmpty()?1:e===uo?-1:0}withIndex(e){if(e===pn||this.indexMap_.hasIndex(e))return this;{const n=this.indexMap_.addIndex(e,this.children_);return new K(this.children_,this.priorityNode_,n)}}isIndexed(e){return e===pn||this.indexMap_.hasIndex(e)}equals(e){if(e===this)return!0;if(e.isLeafNode())return!1;{const n=e;if(this.getPriority().equals(n.getPriority()))if(this.children_.count()===n.children_.count()){const s=this.getIterator(ke),a=n.getIterator(ke);let l=s.getNext(),c=a.getNext();for(;l&&c;){if(l.name!==c.name||!l.node.equals(c.node))return!1;l=s.getNext(),c=a.getNext()}return l===null&&c===null}else return!1;else return!1}}resolveIndex_(e){return e===pn?null:this.indexMap_.get(e.toString())}}K.INTEGER_REGEXP_=/^(0|[1-9]\d*)$/;class kC extends K{constructor(){super(new vt(th),K.EMPTY_NODE,Pn.Default)}compareTo(e){return e===this?0:1}equals(e){return e===this}getPriority(){return this}getImmediateChild(e){return K.EMPTY_NODE}isEmpty(){return!1}}const uo=new kC;Object.defineProperties(ne,{MIN:{value:new ne(pr,K.EMPTY_NODE)},MAX:{value:new ne(Dn,uo)}});wy.__EMPTY_NODE=K.EMPTY_NODE;Ke.__childrenNodeConstructor=K;mC(uo);_C(uo);/**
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
 */const EC=!0;function Ae(t,e=null){if(t===null)return K.EMPTY_NODE;if(typeof t=="object"&&".priority"in t&&(e=t[".priority"]),M(e===null||typeof e=="string"||typeof e=="number"||typeof e=="object"&&".sv"in e,"Invalid priority type found: "+typeof e),typeof t=="object"&&".value"in t&&t[".value"]!==null&&(t=t[".value"]),typeof t!="object"||".sv"in t){const n=t;return new Ke(n,Ae(e))}if(!(t instanceof Array)&&EC){const n=[];let s=!1;if(Ye(t,(c,f)=>{if(c.substring(0,1)!=="."){const p=Ae(f);p.isEmpty()||(s=s||!p.getPriority().isEmpty(),n.push(new ne(c,p)))}}),n.length===0)return K.EMPTY_NODE;const l=Qa(n,pC,c=>c.name,th);if(s){const c=Qa(n,ke.getCompare());return new K(l,Ae(e),new Pn({".priority":c},{".priority":ke}))}else return new K(l,Ae(e),Pn.Default)}else{let n=K.EMPTY_NODE;return Ye(t,(s,a)=>{if(sn(t,s)&&s.substring(0,1)!=="."){const l=Ae(a);(l.isLeafNode()||!l.isEmpty())&&(n=n.updateImmediateChild(s,l))}}),n.updatePriority(Ae(e))}}gC(Ae);/**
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
 */class nh extends gl{constructor(e){super(),this.indexPath_=e,M(!Z(e)&&J(e)!==".priority","Can't create PathIndex with empty path or .priority key")}extractChild(e){return e.getChild(this.indexPath_)}isDefinedOn(e){return!e.getChild(this.indexPath_).isEmpty()}compare(e,n){const s=this.extractChild(e.node),a=this.extractChild(n.node),l=s.compareTo(a);return l===0?ti(e.name,n.name):l}makePost(e,n){const s=Ae(e),a=K.EMPTY_NODE.updateChild(this.indexPath_,s);return new ne(n,a)}maxPost(){const e=K.EMPTY_NODE.updateChild(this.indexPath_,uo);return new ne(Dn,e)}toString(){return Js(this.indexPath_,0).join("/")}}/**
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
 */class CC extends gl{compare(e,n){const s=e.node.compareTo(n.node);return s===0?ti(e.name,n.name):s}isDefinedOn(e){return!0}indexedValueChanged(e,n){return!e.equals(n)}minPost(){return ne.MIN}maxPost(){return ne.MAX}makePost(e,n){const s=Ae(e);return new ne(n,s)}toString(){return".value"}}const rh=new CC;/**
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
 */function Iy(t){return{type:"value",snapshotNode:t}}function zi(t,e){return{type:"child_added",snapshotNode:e,childName:t}}function Zs(t,e){return{type:"child_removed",snapshotNode:e,childName:t}}function eo(t,e,n){return{type:"child_changed",snapshotNode:e,childName:t,oldSnap:n}}function SC(t,e){return{type:"child_moved",snapshotNode:e,childName:t}}/**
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
 */class ih{constructor(e){this.index_=e}updateChild(e,n,s,a,l,c){M(e.isIndexed(this.index_),"A node must be indexed if only a child is updated");const f=e.getImmediateChild(n);return f.getChild(a).equals(s.getChild(a))&&f.isEmpty()===s.isEmpty()||(c!=null&&(s.isEmpty()?e.hasChild(n)?c.trackChildChange(Zs(n,f)):M(e.isLeafNode(),"A child remove without an old child only makes sense on a leaf node"):f.isEmpty()?c.trackChildChange(zi(n,s)):c.trackChildChange(eo(n,s,f))),e.isLeafNode()&&s.isEmpty())?e:e.updateImmediateChild(n,s).withIndex(this.index_)}updateFullNode(e,n,s){return s!=null&&(e.isLeafNode()||e.forEachChild(ke,(a,l)=>{n.hasChild(a)||s.trackChildChange(Zs(a,l))}),n.isLeafNode()||n.forEachChild(ke,(a,l)=>{if(e.hasChild(a)){const c=e.getImmediateChild(a);c.equals(l)||s.trackChildChange(eo(a,l,c))}else s.trackChildChange(zi(a,l))})),n.withIndex(this.index_)}updatePriority(e,n){return e.isEmpty()?K.EMPTY_NODE:e.updatePriority(n)}filtersNodes(){return!1}getIndexedFilter(){return this}getIndex(){return this.index_}}/**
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
 */class to{constructor(e){this.indexedFilter_=new ih(e.getIndex()),this.index_=e.getIndex(),this.startPost_=to.getStartPost_(e),this.endPost_=to.getEndPost_(e),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}getStartPost(){return this.startPost_}getEndPost(){return this.endPost_}matches(e){const n=this.startIsInclusive_?this.index_.compare(this.getStartPost(),e)<=0:this.index_.compare(this.getStartPost(),e)<0,s=this.endIsInclusive_?this.index_.compare(e,this.getEndPost())<=0:this.index_.compare(e,this.getEndPost())<0;return n&&s}updateChild(e,n,s,a,l,c){return this.matches(new ne(n,s))||(s=K.EMPTY_NODE),this.indexedFilter_.updateChild(e,n,s,a,l,c)}updateFullNode(e,n,s){n.isLeafNode()&&(n=K.EMPTY_NODE);let a=n.withIndex(this.index_);a=a.updatePriority(K.EMPTY_NODE);const l=this;return n.forEachChild(ke,(c,f)=>{l.matches(new ne(c,f))||(a=a.updateImmediateChild(c,K.EMPTY_NODE))}),this.indexedFilter_.updateFullNode(e,a,s)}updatePriority(e,n){return e}filtersNodes(){return!0}getIndexedFilter(){return this.indexedFilter_}getIndex(){return this.index_}static getStartPost_(e){if(e.hasStart()){const n=e.getIndexStartName();return e.getIndex().makePost(e.getIndexStartValue(),n)}else return e.getIndex().minPost()}static getEndPost_(e){if(e.hasEnd()){const n=e.getIndexEndName();return e.getIndex().makePost(e.getIndexEndValue(),n)}else return e.getIndex().maxPost()}}/**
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
 */class IC{constructor(e){this.withinDirectionalStart=n=>this.reverse_?this.withinEndPost(n):this.withinStartPost(n),this.withinDirectionalEnd=n=>this.reverse_?this.withinStartPost(n):this.withinEndPost(n),this.withinStartPost=n=>{const s=this.index_.compare(this.rangedFilter_.getStartPost(),n);return this.startIsInclusive_?s<=0:s<0},this.withinEndPost=n=>{const s=this.index_.compare(n,this.rangedFilter_.getEndPost());return this.endIsInclusive_?s<=0:s<0},this.rangedFilter_=new to(e),this.index_=e.getIndex(),this.limit_=e.getLimit(),this.reverse_=!e.isViewFromLeft(),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}updateChild(e,n,s,a,l,c){return this.rangedFilter_.matches(new ne(n,s))||(s=K.EMPTY_NODE),e.getImmediateChild(n).equals(s)?e:e.numChildren()<this.limit_?this.rangedFilter_.getIndexedFilter().updateChild(e,n,s,a,l,c):this.fullLimitUpdateChild_(e,n,s,l,c)}updateFullNode(e,n,s){let a;if(n.isLeafNode()||n.isEmpty())a=K.EMPTY_NODE.withIndex(this.index_);else if(this.limit_*2<n.numChildren()&&n.isIndexed(this.index_)){a=K.EMPTY_NODE.withIndex(this.index_);let l;this.reverse_?l=n.getReverseIteratorFrom(this.rangedFilter_.getEndPost(),this.index_):l=n.getIteratorFrom(this.rangedFilter_.getStartPost(),this.index_);let c=0;for(;l.hasNext()&&c<this.limit_;){const f=l.getNext();if(this.withinDirectionalStart(f))if(this.withinDirectionalEnd(f))a=a.updateImmediateChild(f.name,f.node),c++;else break;else continue}}else{a=n.withIndex(this.index_),a=a.updatePriority(K.EMPTY_NODE);let l;this.reverse_?l=a.getReverseIterator(this.index_):l=a.getIterator(this.index_);let c=0;for(;l.hasNext();){const f=l.getNext();c<this.limit_&&this.withinDirectionalStart(f)&&this.withinDirectionalEnd(f)?c++:a=a.updateImmediateChild(f.name,K.EMPTY_NODE)}}return this.rangedFilter_.getIndexedFilter().updateFullNode(e,a,s)}updatePriority(e,n){return e}filtersNodes(){return!0}getIndexedFilter(){return this.rangedFilter_.getIndexedFilter()}getIndex(){return this.index_}fullLimitUpdateChild_(e,n,s,a,l){let c;if(this.reverse_){const v=this.index_.getCompare();c=(w,N)=>v(N,w)}else c=this.index_.getCompare();const f=e;M(f.numChildren()===this.limit_,"");const p=new ne(n,s),g=this.reverse_?f.getFirstChild(this.index_):f.getLastChild(this.index_),y=this.rangedFilter_.matches(p);if(f.hasChild(n)){const v=f.getImmediateChild(n);let w=a.getChildAfterChild(this.index_,g,this.reverse_);for(;w!=null&&(w.name===n||f.hasChild(w.name));)w=a.getChildAfterChild(this.index_,w,this.reverse_);const N=w==null?1:c(w,p);if(y&&!s.isEmpty()&&N>=0)return l!=null&&l.trackChildChange(eo(n,s,v)),f.updateImmediateChild(n,s);{l!=null&&l.trackChildChange(Zs(n,v));const U=f.updateImmediateChild(n,K.EMPTY_NODE);return w!=null&&this.rangedFilter_.matches(w)?(l!=null&&l.trackChildChange(zi(w.name,w.node)),U.updateImmediateChild(w.name,w.node)):U}}else return s.isEmpty()?e:y&&c(g,p)>=0?(l!=null&&(l.trackChildChange(Zs(g.name,g.node)),l.trackChildChange(zi(n,s))),f.updateImmediateChild(n,s).updateImmediateChild(g.name,K.EMPTY_NODE)):e}}/**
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
 */class _l{constructor(){this.limitSet_=!1,this.startSet_=!1,this.startNameSet_=!1,this.startAfterSet_=!1,this.endSet_=!1,this.endNameSet_=!1,this.endBeforeSet_=!1,this.limit_=0,this.viewFrom_="",this.indexStartValue_=null,this.indexStartName_="",this.indexEndValue_=null,this.indexEndName_="",this.index_=ke}hasStart(){return this.startSet_}isViewFromLeft(){return this.viewFrom_===""?this.startSet_:this.viewFrom_==="l"}getIndexStartValue(){return M(this.startSet_,"Only valid if start has been set"),this.indexStartValue_}getIndexStartName(){return M(this.startSet_,"Only valid if start has been set"),this.startNameSet_?this.indexStartName_:pr}hasEnd(){return this.endSet_}getIndexEndValue(){return M(this.endSet_,"Only valid if end has been set"),this.indexEndValue_}getIndexEndName(){return M(this.endSet_,"Only valid if end has been set"),this.endNameSet_?this.indexEndName_:Dn}hasLimit(){return this.limitSet_}hasAnchoredLimit(){return this.limitSet_&&this.viewFrom_!==""}getLimit(){return M(this.limitSet_,"Only valid if limit has been set"),this.limit_}getIndex(){return this.index_}loadsAllData(){return!(this.startSet_||this.endSet_||this.limitSet_)}isDefault(){return this.loadsAllData()&&this.index_===ke}copy(){const e=new _l;return e.limitSet_=this.limitSet_,e.limit_=this.limit_,e.startSet_=this.startSet_,e.startAfterSet_=this.startAfterSet_,e.indexStartValue_=this.indexStartValue_,e.startNameSet_=this.startNameSet_,e.indexStartName_=this.indexStartName_,e.endSet_=this.endSet_,e.endBeforeSet_=this.endBeforeSet_,e.indexEndValue_=this.indexEndValue_,e.endNameSet_=this.endNameSet_,e.indexEndName_=this.indexEndName_,e.index_=this.index_,e.viewFrom_=this.viewFrom_,e}}function TC(t){return t.loadsAllData()?new ih(t.getIndex()):t.hasLimit()?new IC(t):new to(t)}function RC(t,e){const n=t.copy();return n.limitSet_=!0,n.limit_=e,n.viewFrom_="l",n}function NC(t,e){const n=t.copy();return n.limitSet_=!0,n.limit_=e,n.viewFrom_="r",n}function wd(t,e,n){const s=t.copy();return s.startSet_=!0,e===void 0&&(e=null),s.indexStartValue_=e,n!=null?(s.startNameSet_=!0,s.indexStartName_=n):(s.startNameSet_=!1,s.indexStartName_=""),s}function PC(t,e,n){let s;return t.index_===pn||n?s=wd(t,e,n):s=wd(t,e,Dn),s.startAfterSet_=!0,s}function kd(t,e,n){const s=t.copy();return s.endSet_=!0,e===void 0&&(e=null),s.indexEndValue_=e,n!==void 0?(s.endNameSet_=!0,s.indexEndName_=n):(s.endNameSet_=!1,s.indexEndName_=""),s}function AC(t,e,n){let s;return t.index_===pn||n?s=kd(t,e,n):s=kd(t,e,pr),s.endBeforeSet_=!0,s}function yl(t,e){const n=t.copy();return n.index_=e,n}function bg(t){const e={};if(t.isDefault())return e;let n;if(t.index_===ke?n="$priority":t.index_===rh?n="$value":t.index_===pn?n="$key":(M(t.index_ instanceof nh,"Unrecognized index type!"),n=t.index_.toString()),e.orderBy=je(n),t.startSet_){const s=t.startAfterSet_?"startAfter":"startAt";e[s]=je(t.indexStartValue_),t.startNameSet_&&(e[s]+=","+je(t.indexStartName_))}if(t.endSet_){const s=t.endBeforeSet_?"endBefore":"endAt";e[s]=je(t.indexEndValue_),t.endNameSet_&&(e[s]+=","+je(t.indexEndName_))}return t.limitSet_&&(t.isViewFromLeft()?e.limitToFirst=t.limit_:e.limitToLast=t.limit_),e}function Dg(t){const e={};if(t.startSet_&&(e.sp=t.indexStartValue_,t.startNameSet_&&(e.sn=t.indexStartName_),e.sin=!t.startAfterSet_),t.endSet_&&(e.ep=t.indexEndValue_,t.endNameSet_&&(e.en=t.indexEndName_),e.ein=!t.endBeforeSet_),t.limitSet_){e.l=t.limit_;let n=t.viewFrom_;n===""&&(t.isViewFromLeft()?n="l":n="r"),e.vf=n}return t.index_!==ke&&(e.i=t.index_.toString()),e}/**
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
 */class Ya extends gy{reportStats(e){throw new Error("Method not implemented.")}static getListenId_(e,n){return n!==void 0?"tag$"+n:(M(e._queryParams.isDefault(),"should have a tag if it's not a default query."),e._path.toString())}constructor(e,n,s,a){super(),this.repoInfo_=e,this.onDataUpdate_=n,this.authTokenProvider_=s,this.appCheckTokenProvider_=a,this.log_=lo("p:rest:"),this.listens_={}}listen(e,n,s,a){const l=e._path.toString();this.log_("Listen called for "+l+" "+e._queryIdentifier);const c=Ya.getListenId_(e,s),f={};this.listens_[c]=f;const p=bg(e._queryParams);this.restRequest_(l+".json",p,(g,y)=>{let v=y;if(g===404&&(v=null,g=null),g===null&&this.onDataUpdate_(l,v,!1,s),jr(this.listens_,c)===f){let w;g?g===401?w="permission_denied":w="rest_error:"+g:w="ok",a(w,null)}})}unlisten(e,n){const s=Ya.getListenId_(e,n);delete this.listens_[s]}get(e){const n=bg(e._queryParams),s=e._path.toString(),a=new Pt;return this.restRequest_(s+".json",n,(l,c)=>{let f=c;l===404&&(f=null,l=null),l===null?(this.onDataUpdate_(s,f,!1,null),a.resolve(f)):a.reject(new Error(f))}),a.promise}refreshAuthToken(e){}restRequest_(e,n={},s){return n.format="export",Promise.all([this.authTokenProvider_.getToken(!1),this.appCheckTokenProvider_.getToken(!1)]).then(([a,l])=>{a&&a.accessToken&&(n.auth=a.accessToken),l&&l.token&&(n.ac=l.token);const c=(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host+e+"?ns="+this.repoInfo_.namespace+Wi(n);this.log_("Sending REST request for "+c);const f=new XMLHttpRequest;f.onreadystatechange=()=>{if(s&&f.readyState===4){this.log_("REST Response for "+c+" received. status:",f.status,"response:",f.responseText);let p=null;if(f.status>=200&&f.status<300){try{p=Qs(f.responseText)}catch{rt("Failed to parse JSON response for "+c+": "+f.responseText)}s(null,p)}else f.status!==401&&f.status!==404&&rt("Got unsuccessful REST response for "+c+" Status: "+f.status),s(f.status);s=null}},f.open("GET",c,!0),f.send()})}}/**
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
 */class xC{constructor(){this.rootNode_=K.EMPTY_NODE}getNode(e){return this.rootNode_.getChild(e)}updateSnapshot(e,n){this.rootNode_=this.rootNode_.updateChild(e,n)}}/**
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
 */function Xa(){return{value:null,children:new Map}}function Ki(t,e,n){if(Z(e))t.value=n,t.children.clear();else if(t.value!==null)t.value=t.value.updateChild(e,n);else{const s=J(e);t.children.has(s)||t.children.set(s,Xa());const a=t.children.get(s);e=_e(e),Ki(a,e,n)}}function Ed(t,e){if(Z(e))return t.value=null,t.children.clear(),!0;if(t.value!==null){if(t.value.isLeafNode())return!1;{const n=t.value;return t.value=null,n.forEachChild(ke,(s,a)=>{Ki(t,new he(s),a)}),Ed(t,e)}}else if(t.children.size>0){const n=J(e);return e=_e(e),t.children.has(n)&&Ed(t.children.get(n),e)&&t.children.delete(n),t.children.size===0}else return!0}function Cd(t,e,n){t.value!==null?n(e,t.value):OC(t,(s,a)=>{const l=new he(e.toString()+"/"+s);Cd(a,l,n)})}function OC(t,e){t.children.forEach((n,s)=>{e(s,n)})}/**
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
 */class MC{constructor(e){this.collection_=e,this.last_=null}get(){const e=this.collection_.get(),n=Object.assign({},e);return this.last_&&Ye(this.last_,(s,a)=>{n[s]=n[s]-a}),this.last_=e,n}}/**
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
 */const Lg=10*1e3,bC=30*1e3,DC=300*1e3;class LC{constructor(e,n){this.server_=n,this.statsToReport_={},this.statsListener_=new MC(e);const s=Lg+(bC-Lg)*Math.random();Hs(this.reportStats_.bind(this),Math.floor(s))}reportStats_(){const e=this.statsListener_.get(),n={};let s=!1;Ye(e,(a,l)=>{l>0&&sn(this.statsToReport_,a)&&(n[a]=l,s=!0)}),s&&this.server_.reportStats(n),Hs(this.reportStats_.bind(this),Math.floor(Math.random()*2*DC))}}/**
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
 */var Jt;(function(t){t[t.OVERWRITE=0]="OVERWRITE",t[t.MERGE=1]="MERGE",t[t.ACK_USER_WRITE=2]="ACK_USER_WRITE",t[t.LISTEN_COMPLETE=3]="LISTEN_COMPLETE"})(Jt||(Jt={}));function sh(){return{fromUser:!0,fromServer:!1,queryId:null,tagged:!1}}function oh(){return{fromUser:!1,fromServer:!0,queryId:null,tagged:!1}}function ah(t){return{fromUser:!1,fromServer:!0,queryId:t,tagged:!0}}/**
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
 */class Ja{constructor(e,n,s){this.path=e,this.affectedTree=n,this.revert=s,this.type=Jt.ACK_USER_WRITE,this.source=sh()}operationForChild(e){if(Z(this.path)){if(this.affectedTree.value!=null)return M(this.affectedTree.children.isEmpty(),"affectedTree should not have overlapping affected paths."),this;{const n=this.affectedTree.subtree(new he(e));return new Ja(ue(),n,this.revert)}}else return M(J(this.path)===e,"operationForChild called for unrelated child."),new Ja(_e(this.path),this.affectedTree,this.revert)}}/**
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
 */class Bi{constructor(e,n,s){this.source=e,this.path=n,this.children=s,this.type=Jt.MERGE}operationForChild(e){if(Z(this.path)){const n=this.children.subtree(new he(e));return n.isEmpty()?null:n.value?new Wr(this.source,ue(),n.value):new Bi(this.source,ue(),n)}else return M(J(this.path)===e,"Can't get a merge for a child not on the path of the operation"),new Bi(this.source,_e(this.path),this.children)}toString(){return"Operation("+this.path+": "+this.source.toString()+" merge: "+this.children.toString()+")"}}/**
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
 */class FC{constructor(e){this.query_=e,this.index_=this.query_._queryParams.getIndex()}}function UC(t,e,n,s){const a=[],l=[];return e.forEach(c=>{c.type==="child_changed"&&t.index_.indexedValueChanged(c.oldSnap,c.snapshotNode)&&l.push(SC(c.childName,c.snapshotNode))}),Bs(t,a,"child_removed",e,s,n),Bs(t,a,"child_added",e,s,n),Bs(t,a,"child_moved",l,s,n),Bs(t,a,"child_changed",e,s,n),Bs(t,a,"value",e,s,n),a}function Bs(t,e,n,s,a,l){const c=s.filter(f=>f.type===n);c.sort((f,p)=>BC(t,f,p)),c.forEach(f=>{const p=zC(t,f,l);a.forEach(g=>{g.respondsTo(f.type)&&e.push(g.createEvent(p,t.query_))})})}function zC(t,e,n){return e.type==="value"||e.type==="child_removed"||(e.prevName=n.getPredecessorChildName(e.childName,e.snapshotNode,t.index_)),e}function BC(t,e,n){if(e.childName==null||n.childName==null)throw Hi("Should only compare child_ events.");const s=new ne(e.childName,e.snapshotNode),a=new ne(n.childName,n.snapshotNode);return t.index_.compare(s,a)}/**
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
 */function vl(t,e){return{eventCache:t,serverCache:e}}function Ws(t,e,n,s){return vl(new gr(e,n,s),t.serverCache)}function Ty(t,e,n,s){return vl(t.eventCache,new gr(e,n,s))}function Za(t){return t.eventCache.isFullyInitialized()?t.eventCache.getNode():null}function $r(t){return t.serverCache.isFullyInitialized()?t.serverCache.getNode():null}/**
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
 */let Xc;const VC=()=>(Xc||(Xc=new vt(CE)),Xc);class we{static fromObject(e){let n=new we(null);return Ye(e,(s,a)=>{n=n.set(new he(s),a)}),n}constructor(e,n=VC()){this.value=e,this.children=n}isEmpty(){return this.value===null&&this.children.isEmpty()}findRootMostMatchingPathAndValue(e,n){if(this.value!=null&&n(this.value))return{path:ue(),value:this.value};if(Z(e))return null;{const s=J(e),a=this.children.get(s);if(a!==null){const l=a.findRootMostMatchingPathAndValue(_e(e),n);return l!=null?{path:Te(new he(s),l.path),value:l.value}:null}else return null}}findRootMostValueAndPath(e){return this.findRootMostMatchingPathAndValue(e,()=>!0)}subtree(e){if(Z(e))return this;{const n=J(e),s=this.children.get(n);return s!==null?s.subtree(_e(e)):new we(null)}}set(e,n){if(Z(e))return new we(n,this.children);{const s=J(e),l=(this.children.get(s)||new we(null)).set(_e(e),n),c=this.children.insert(s,l);return new we(this.value,c)}}remove(e){if(Z(e))return this.children.isEmpty()?new we(null):new we(null,this.children);{const n=J(e),s=this.children.get(n);if(s){const a=s.remove(_e(e));let l;return a.isEmpty()?l=this.children.remove(n):l=this.children.insert(n,a),this.value===null&&l.isEmpty()?new we(null):new we(this.value,l)}else return this}}get(e){if(Z(e))return this.value;{const n=J(e),s=this.children.get(n);return s?s.get(_e(e)):null}}setTree(e,n){if(Z(e))return n;{const s=J(e),l=(this.children.get(s)||new we(null)).setTree(_e(e),n);let c;return l.isEmpty()?c=this.children.remove(s):c=this.children.insert(s,l),new we(this.value,c)}}fold(e){return this.fold_(ue(),e)}fold_(e,n){const s={};return this.children.inorderTraversal((a,l)=>{s[a]=l.fold_(Te(e,a),n)}),n(e,this.value,s)}findOnPath(e,n){return this.findOnPath_(e,ue(),n)}findOnPath_(e,n,s){const a=this.value?s(n,this.value):!1;if(a)return a;if(Z(e))return null;{const l=J(e),c=this.children.get(l);return c?c.findOnPath_(_e(e),Te(n,l),s):null}}foreachOnPath(e,n){return this.foreachOnPath_(e,ue(),n)}foreachOnPath_(e,n,s){if(Z(e))return this;{this.value&&s(n,this.value);const a=J(e),l=this.children.get(a);return l?l.foreachOnPath_(_e(e),Te(n,a),s):new we(null)}}foreach(e){this.foreach_(ue(),e)}foreach_(e,n){this.children.inorderTraversal((s,a)=>{a.foreach_(Te(e,s),n)}),this.value&&n(e,this.value)}foreachChild(e){this.children.inorderTraversal((n,s)=>{s.value&&e(n,s.value)})}}/**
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
 */class tn{constructor(e){this.writeTree_=e}static empty(){return new tn(new we(null))}}function $s(t,e,n){if(Z(e))return new tn(new we(n));{const s=t.writeTree_.findRootMostValueAndPath(e);if(s!=null){const a=s.path;let l=s.value;const c=lt(a,e);return l=l.updateChild(c,n),new tn(t.writeTree_.set(a,l))}else{const a=new we(n),l=t.writeTree_.setTree(e,a);return new tn(l)}}}function Sd(t,e,n){let s=t;return Ye(n,(a,l)=>{s=$s(s,Te(e,a),l)}),s}function Fg(t,e){if(Z(e))return tn.empty();{const n=t.writeTree_.setTree(e,new we(null));return new tn(n)}}function Id(t,e){return ni(t,e)!=null}function ni(t,e){const n=t.writeTree_.findRootMostValueAndPath(e);return n!=null?t.writeTree_.get(n.path).getChild(lt(n.path,e)):null}function Ug(t){const e=[],n=t.writeTree_.value;return n!=null?n.isLeafNode()||n.forEachChild(ke,(s,a)=>{e.push(new ne(s,a))}):t.writeTree_.children.inorderTraversal((s,a)=>{a.value!=null&&e.push(new ne(s,a.value))}),e}function hr(t,e){if(Z(e))return t;{const n=ni(t,e);return n!=null?new tn(new we(n)):new tn(t.writeTree_.subtree(e))}}function Td(t){return t.writeTree_.isEmpty()}function Vi(t,e){return Ry(ue(),t.writeTree_,e)}function Ry(t,e,n){if(e.value!=null)return n.updateChild(t,e.value);{let s=null;return e.children.inorderTraversal((a,l)=>{a===".priority"?(M(l.value!==null,"Priority writes must always be leaf nodes"),s=l.value):n=Ry(Te(t,a),l,n)}),!n.getChild(t).isEmpty()&&s!==null&&(n=n.updateChild(Te(t,".priority"),s)),n}}/**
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
 */function wl(t,e){return xy(e,t)}function jC(t,e,n,s,a){M(s>t.lastWriteId,"Stacking an older write on top of newer ones"),a===void 0&&(a=!0),t.allWrites.push({path:e,snap:n,writeId:s,visible:a}),a&&(t.visibleWrites=$s(t.visibleWrites,e,n)),t.lastWriteId=s}function HC(t,e,n,s){M(s>t.lastWriteId,"Stacking an older merge on top of newer ones"),t.allWrites.push({path:e,children:n,writeId:s,visible:!0}),t.visibleWrites=Sd(t.visibleWrites,e,n),t.lastWriteId=s}function WC(t,e){for(let n=0;n<t.allWrites.length;n++){const s=t.allWrites[n];if(s.writeId===e)return s}return null}function $C(t,e){const n=t.allWrites.findIndex(f=>f.writeId===e);M(n>=0,"removeWrite called with nonexistent writeId.");const s=t.allWrites[n];t.allWrites.splice(n,1);let a=s.visible,l=!1,c=t.allWrites.length-1;for(;a&&c>=0;){const f=t.allWrites[c];f.visible&&(c>=n&&qC(f,s.path)?a=!1:zt(s.path,f.path)&&(l=!0)),c--}if(a){if(l)return KC(t),!0;if(s.snap)t.visibleWrites=Fg(t.visibleWrites,s.path);else{const f=s.children;Ye(f,p=>{t.visibleWrites=Fg(t.visibleWrites,Te(s.path,p))})}return!0}else return!1}function qC(t,e){if(t.snap)return zt(t.path,e);for(const n in t.children)if(t.children.hasOwnProperty(n)&&zt(Te(t.path,n),e))return!0;return!1}function KC(t){t.visibleWrites=Ny(t.allWrites,GC,ue()),t.allWrites.length>0?t.lastWriteId=t.allWrites[t.allWrites.length-1].writeId:t.lastWriteId=-1}function GC(t){return t.visible}function Ny(t,e,n){let s=tn.empty();for(let a=0;a<t.length;++a){const l=t[a];if(e(l)){const c=l.path;let f;if(l.snap)zt(n,c)?(f=lt(n,c),s=$s(s,f,l.snap)):zt(c,n)&&(f=lt(c,n),s=$s(s,ue(),l.snap.getChild(f)));else if(l.children){if(zt(n,c))f=lt(n,c),s=Sd(s,f,l.children);else if(zt(c,n))if(f=lt(c,n),Z(f))s=Sd(s,ue(),l.children);else{const p=jr(l.children,J(f));if(p){const g=p.getChild(_e(f));s=$s(s,ue(),g)}}}else throw Hi("WriteRecord should have .snap or .children")}}return s}function Py(t,e,n,s,a){if(!s&&!a){const l=ni(t.visibleWrites,e);if(l!=null)return l;{const c=hr(t.visibleWrites,e);if(Td(c))return n;if(n==null&&!Id(c,ue()))return null;{const f=n||K.EMPTY_NODE;return Vi(c,f)}}}else{const l=hr(t.visibleWrites,e);if(!a&&Td(l))return n;if(!a&&n==null&&!Id(l,ue()))return null;{const c=function(g){return(g.visible||a)&&(!s||!~s.indexOf(g.writeId))&&(zt(g.path,e)||zt(e,g.path))},f=Ny(t.allWrites,c,e),p=n||K.EMPTY_NODE;return Vi(f,p)}}}function QC(t,e,n){let s=K.EMPTY_NODE;const a=ni(t.visibleWrites,e);if(a)return a.isLeafNode()||a.forEachChild(ke,(l,c)=>{s=s.updateImmediateChild(l,c)}),s;if(n){const l=hr(t.visibleWrites,e);return n.forEachChild(ke,(c,f)=>{const p=Vi(hr(l,new he(c)),f);s=s.updateImmediateChild(c,p)}),Ug(l).forEach(c=>{s=s.updateImmediateChild(c.name,c.node)}),s}else{const l=hr(t.visibleWrites,e);return Ug(l).forEach(c=>{s=s.updateImmediateChild(c.name,c.node)}),s}}function YC(t,e,n,s,a){M(s||a,"Either existingEventSnap or existingServerSnap must exist");const l=Te(e,n);if(Id(t.visibleWrites,l))return null;{const c=hr(t.visibleWrites,l);return Td(c)?a.getChild(n):Vi(c,a.getChild(n))}}function XC(t,e,n,s){const a=Te(e,n),l=ni(t.visibleWrites,a);if(l!=null)return l;if(s.isCompleteForChild(n)){const c=hr(t.visibleWrites,a);return Vi(c,s.getNode().getImmediateChild(n))}else return null}function JC(t,e){return ni(t.visibleWrites,e)}function ZC(t,e,n,s,a,l,c){let f;const p=hr(t.visibleWrites,e),g=ni(p,ue());if(g!=null)f=g;else if(n!=null)f=Vi(p,n);else return[];if(f=f.withIndex(c),!f.isEmpty()&&!f.isLeafNode()){const y=[],v=c.getCompare(),w=l?f.getReverseIteratorFrom(s,c):f.getIteratorFrom(s,c);let N=w.getNext();for(;N&&y.length<a;)v(N,s)!==0&&y.push(N),N=w.getNext();return y}else return[]}function e2(){return{visibleWrites:tn.empty(),allWrites:[],lastWriteId:-1}}function el(t,e,n,s){return Py(t.writeTree,t.treePath,e,n,s)}function lh(t,e){return QC(t.writeTree,t.treePath,e)}function zg(t,e,n,s){return YC(t.writeTree,t.treePath,e,n,s)}function tl(t,e){return JC(t.writeTree,Te(t.treePath,e))}function t2(t,e,n,s,a,l){return ZC(t.writeTree,t.treePath,e,n,s,a,l)}function uh(t,e,n){return XC(t.writeTree,t.treePath,e,n)}function Ay(t,e){return xy(Te(t.treePath,e),t.writeTree)}function xy(t,e){return{treePath:t,writeTree:e}}/**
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
 */class n2{constructor(){this.changeMap=new Map}trackChildChange(e){const n=e.type,s=e.childName;M(n==="child_added"||n==="child_changed"||n==="child_removed","Only child changes supported for tracking"),M(s!==".priority","Only non-priority child changes can be tracked.");const a=this.changeMap.get(s);if(a){const l=a.type;if(n==="child_added"&&l==="child_removed")this.changeMap.set(s,eo(s,e.snapshotNode,a.snapshotNode));else if(n==="child_removed"&&l==="child_added")this.changeMap.delete(s);else if(n==="child_removed"&&l==="child_changed")this.changeMap.set(s,Zs(s,a.oldSnap));else if(n==="child_changed"&&l==="child_added")this.changeMap.set(s,zi(s,e.snapshotNode));else if(n==="child_changed"&&l==="child_changed")this.changeMap.set(s,eo(s,e.snapshotNode,a.oldSnap));else throw Hi("Illegal combination of changes: "+e+" occurred after "+a)}else this.changeMap.set(s,e)}getChanges(){return Array.from(this.changeMap.values())}}/**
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
 */class r2{getCompleteChild(e){return null}getChildAfterChild(e,n,s){return null}}const Oy=new r2;class ch{constructor(e,n,s=null){this.writes_=e,this.viewCache_=n,this.optCompleteServerCache_=s}getCompleteChild(e){const n=this.viewCache_.eventCache;if(n.isCompleteForChild(e))return n.getNode().getImmediateChild(e);{const s=this.optCompleteServerCache_!=null?new gr(this.optCompleteServerCache_,!0,!1):this.viewCache_.serverCache;return uh(this.writes_,e,s)}}getChildAfterChild(e,n,s){const a=this.optCompleteServerCache_!=null?this.optCompleteServerCache_:$r(this.viewCache_),l=t2(this.writes_,a,n,1,s,e);return l.length===0?null:l[0]}}/**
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
 */function i2(t){return{filter:t}}function s2(t,e){M(e.eventCache.getNode().isIndexed(t.filter.getIndex()),"Event snap not indexed"),M(e.serverCache.getNode().isIndexed(t.filter.getIndex()),"Server snap not indexed")}function o2(t,e,n,s,a){const l=new n2;let c,f;if(n.type===Jt.OVERWRITE){const g=n;g.source.fromUser?c=Rd(t,e,g.path,g.snap,s,a,l):(M(g.source.fromServer,"Unknown source."),f=g.source.tagged||e.serverCache.isFiltered()&&!Z(g.path),c=nl(t,e,g.path,g.snap,s,a,f,l))}else if(n.type===Jt.MERGE){const g=n;g.source.fromUser?c=l2(t,e,g.path,g.children,s,a,l):(M(g.source.fromServer,"Unknown source."),f=g.source.tagged||e.serverCache.isFiltered(),c=Nd(t,e,g.path,g.children,s,a,f,l))}else if(n.type===Jt.ACK_USER_WRITE){const g=n;g.revert?c=d2(t,e,g.path,s,a,l):c=u2(t,e,g.path,g.affectedTree,s,a,l)}else if(n.type===Jt.LISTEN_COMPLETE)c=c2(t,e,n.path,s,l);else throw Hi("Unknown operation type: "+n.type);const p=l.getChanges();return a2(e,c,p),{viewCache:c,changes:p}}function a2(t,e,n){const s=e.eventCache;if(s.isFullyInitialized()){const a=s.getNode().isLeafNode()||s.getNode().isEmpty(),l=Za(t);(n.length>0||!t.eventCache.isFullyInitialized()||a&&!s.getNode().equals(l)||!s.getNode().getPriority().equals(l.getPriority()))&&n.push(Iy(Za(e)))}}function My(t,e,n,s,a,l){const c=e.eventCache;if(tl(s,n)!=null)return e;{let f,p;if(Z(n))if(M(e.serverCache.isFullyInitialized(),"If change path is empty, we must have complete server data"),e.serverCache.isFiltered()){const g=$r(e),y=g instanceof K?g:K.EMPTY_NODE,v=lh(s,y);f=t.filter.updateFullNode(e.eventCache.getNode(),v,l)}else{const g=el(s,$r(e));f=t.filter.updateFullNode(e.eventCache.getNode(),g,l)}else{const g=J(n);if(g===".priority"){M(mr(n)===1,"Can't have a priority with additional path components");const y=c.getNode();p=e.serverCache.getNode();const v=zg(s,n,y,p);v!=null?f=t.filter.updatePriority(y,v):f=c.getNode()}else{const y=_e(n);let v;if(c.isCompleteForChild(g)){p=e.serverCache.getNode();const w=zg(s,n,c.getNode(),p);w!=null?v=c.getNode().getImmediateChild(g).updateChild(y,w):v=c.getNode().getImmediateChild(g)}else v=uh(s,g,e.serverCache);v!=null?f=t.filter.updateChild(c.getNode(),g,v,y,a,l):f=c.getNode()}}return Ws(e,f,c.isFullyInitialized()||Z(n),t.filter.filtersNodes())}}function nl(t,e,n,s,a,l,c,f){const p=e.serverCache;let g;const y=c?t.filter:t.filter.getIndexedFilter();if(Z(n))g=y.updateFullNode(p.getNode(),s,null);else if(y.filtersNodes()&&!p.isFiltered()){const N=p.getNode().updateChild(n,s);g=y.updateFullNode(p.getNode(),N,null)}else{const N=J(n);if(!p.isCompleteForPath(n)&&mr(n)>1)return e;const D=_e(n),z=p.getNode().getImmediateChild(N).updateChild(D,s);N===".priority"?g=y.updatePriority(p.getNode(),z):g=y.updateChild(p.getNode(),N,z,D,Oy,null)}const v=Ty(e,g,p.isFullyInitialized()||Z(n),y.filtersNodes()),w=new ch(a,v,l);return My(t,v,n,a,w,f)}function Rd(t,e,n,s,a,l,c){const f=e.eventCache;let p,g;const y=new ch(a,e,l);if(Z(n))g=t.filter.updateFullNode(e.eventCache.getNode(),s,c),p=Ws(e,g,!0,t.filter.filtersNodes());else{const v=J(n);if(v===".priority")g=t.filter.updatePriority(e.eventCache.getNode(),s),p=Ws(e,g,f.isFullyInitialized(),f.isFiltered());else{const w=_e(n),N=f.getNode().getImmediateChild(v);let D;if(Z(w))D=s;else{const U=y.getCompleteChild(v);U!=null?Jd(w)===".priority"&&U.getChild(yy(w)).isEmpty()?D=U:D=U.updateChild(w,s):D=K.EMPTY_NODE}if(N.equals(D))p=e;else{const U=t.filter.updateChild(f.getNode(),v,D,w,y,c);p=Ws(e,U,f.isFullyInitialized(),t.filter.filtersNodes())}}}return p}function Bg(t,e){return t.eventCache.isCompleteForChild(e)}function l2(t,e,n,s,a,l,c){let f=e;return s.foreach((p,g)=>{const y=Te(n,p);Bg(e,J(y))&&(f=Rd(t,f,y,g,a,l,c))}),s.foreach((p,g)=>{const y=Te(n,p);Bg(e,J(y))||(f=Rd(t,f,y,g,a,l,c))}),f}function Vg(t,e,n){return n.foreach((s,a)=>{e=e.updateChild(s,a)}),e}function Nd(t,e,n,s,a,l,c,f){if(e.serverCache.getNode().isEmpty()&&!e.serverCache.isFullyInitialized())return e;let p=e,g;Z(n)?g=s:g=new we(null).setTree(n,s);const y=e.serverCache.getNode();return g.children.inorderTraversal((v,w)=>{if(y.hasChild(v)){const N=e.serverCache.getNode().getImmediateChild(v),D=Vg(t,N,w);p=nl(t,p,new he(v),D,a,l,c,f)}}),g.children.inorderTraversal((v,w)=>{const N=!e.serverCache.isCompleteForChild(v)&&w.value===null;if(!y.hasChild(v)&&!N){const D=e.serverCache.getNode().getImmediateChild(v),U=Vg(t,D,w);p=nl(t,p,new he(v),U,a,l,c,f)}}),p}function u2(t,e,n,s,a,l,c){if(tl(a,n)!=null)return e;const f=e.serverCache.isFiltered(),p=e.serverCache;if(s.value!=null){if(Z(n)&&p.isFullyInitialized()||p.isCompleteForPath(n))return nl(t,e,n,p.getNode().getChild(n),a,l,f,c);if(Z(n)){let g=new we(null);return p.getNode().forEachChild(pn,(y,v)=>{g=g.set(new he(y),v)}),Nd(t,e,n,g,a,l,f,c)}else return e}else{let g=new we(null);return s.foreach((y,v)=>{const w=Te(n,y);p.isCompleteForPath(w)&&(g=g.set(y,p.getNode().getChild(w)))}),Nd(t,e,n,g,a,l,f,c)}}function c2(t,e,n,s,a){const l=e.serverCache,c=Ty(e,l.getNode(),l.isFullyInitialized()||Z(n),l.isFiltered());return My(t,c,n,s,Oy,a)}function d2(t,e,n,s,a,l){let c;if(tl(s,n)!=null)return e;{const f=new ch(s,e,a),p=e.eventCache.getNode();let g;if(Z(n)||J(n)===".priority"){let y;if(e.serverCache.isFullyInitialized())y=el(s,$r(e));else{const v=e.serverCache.getNode();M(v instanceof K,"serverChildren would be complete if leaf node"),y=lh(s,v)}y=y,g=t.filter.updateFullNode(p,y,l)}else{const y=J(n);let v=uh(s,y,e.serverCache);v==null&&e.serverCache.isCompleteForChild(y)&&(v=p.getImmediateChild(y)),v!=null?g=t.filter.updateChild(p,y,v,_e(n),f,l):e.eventCache.getNode().hasChild(y)?g=t.filter.updateChild(p,y,K.EMPTY_NODE,_e(n),f,l):g=p,g.isEmpty()&&e.serverCache.isFullyInitialized()&&(c=el(s,$r(e)),c.isLeafNode()&&(g=t.filter.updateFullNode(g,c,l)))}return c=e.serverCache.isFullyInitialized()||tl(s,ue())!=null,Ws(e,g,c,t.filter.filtersNodes())}}/**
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
 */class h2{constructor(e,n){this.query_=e,this.eventRegistrations_=[];const s=this.query_._queryParams,a=new ih(s.getIndex()),l=TC(s);this.processor_=i2(l);const c=n.serverCache,f=n.eventCache,p=a.updateFullNode(K.EMPTY_NODE,c.getNode(),null),g=l.updateFullNode(K.EMPTY_NODE,f.getNode(),null),y=new gr(p,c.isFullyInitialized(),a.filtersNodes()),v=new gr(g,f.isFullyInitialized(),l.filtersNodes());this.viewCache_=vl(v,y),this.eventGenerator_=new FC(this.query_)}get query(){return this.query_}}function f2(t){return t.viewCache_.serverCache.getNode()}function p2(t){return Za(t.viewCache_)}function m2(t,e){const n=$r(t.viewCache_);return n&&(t.query._queryParams.loadsAllData()||!Z(e)&&!n.getImmediateChild(J(e)).isEmpty())?n.getChild(e):null}function jg(t){return t.eventRegistrations_.length===0}function g2(t,e){t.eventRegistrations_.push(e)}function Hg(t,e,n){const s=[];if(n){M(e==null,"A cancel should cancel all event registrations.");const a=t.query._path;t.eventRegistrations_.forEach(l=>{const c=l.createCancelEvent(n,a);c&&s.push(c)})}if(e){let a=[];for(let l=0;l<t.eventRegistrations_.length;++l){const c=t.eventRegistrations_[l];if(!c.matches(e))a.push(c);else if(e.hasAnyCallback()){a=a.concat(t.eventRegistrations_.slice(l+1));break}}t.eventRegistrations_=a}else t.eventRegistrations_=[];return s}function Wg(t,e,n,s){e.type===Jt.MERGE&&e.source.queryId!==null&&(M($r(t.viewCache_),"We should always have a full cache before handling merges"),M(Za(t.viewCache_),"Missing event cache, even though we have a server cache"));const a=t.viewCache_,l=o2(t.processor_,a,e,n,s);return s2(t.processor_,l.viewCache),M(l.viewCache.serverCache.isFullyInitialized()||!a.serverCache.isFullyInitialized(),"Once a server snap is complete, it should never go back"),t.viewCache_=l.viewCache,by(t,l.changes,l.viewCache.eventCache.getNode(),null)}function _2(t,e){const n=t.viewCache_.eventCache,s=[];return n.getNode().isLeafNode()||n.getNode().forEachChild(ke,(l,c)=>{s.push(zi(l,c))}),n.isFullyInitialized()&&s.push(Iy(n.getNode())),by(t,s,n.getNode(),e)}function by(t,e,n,s){const a=s?[s]:t.eventRegistrations_;return UC(t.eventGenerator_,e,n,a)}/**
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
 */let rl;class Dy{constructor(){this.views=new Map}}function y2(t){M(!rl,"__referenceConstructor has already been defined"),rl=t}function v2(){return M(rl,"Reference.ts has not been loaded"),rl}function w2(t){return t.views.size===0}function dh(t,e,n,s){const a=e.source.queryId;if(a!==null){const l=t.views.get(a);return M(l!=null,"SyncTree gave us an op for an invalid query."),Wg(l,e,n,s)}else{let l=[];for(const c of t.views.values())l=l.concat(Wg(c,e,n,s));return l}}function Ly(t,e,n,s,a){const l=e._queryIdentifier,c=t.views.get(l);if(!c){let f=el(n,a?s:null),p=!1;f?p=!0:s instanceof K?(f=lh(n,s),p=!1):(f=K.EMPTY_NODE,p=!1);const g=vl(new gr(f,p,!1),new gr(s,a,!1));return new h2(e,g)}return c}function k2(t,e,n,s,a,l){const c=Ly(t,e,s,a,l);return t.views.has(e._queryIdentifier)||t.views.set(e._queryIdentifier,c),g2(c,n),_2(c,n)}function E2(t,e,n,s){const a=e._queryIdentifier,l=[];let c=[];const f=_r(t);if(a==="default")for(const[p,g]of t.views.entries())c=c.concat(Hg(g,n,s)),jg(g)&&(t.views.delete(p),g.query._queryParams.loadsAllData()||l.push(g.query));else{const p=t.views.get(a);p&&(c=c.concat(Hg(p,n,s)),jg(p)&&(t.views.delete(a),p.query._queryParams.loadsAllData()||l.push(p.query)))}return f&&!_r(t)&&l.push(new(v2())(e._repo,e._path)),{removed:l,events:c}}function Fy(t){const e=[];for(const n of t.views.values())n.query._queryParams.loadsAllData()||e.push(n);return e}function fr(t,e){let n=null;for(const s of t.views.values())n=n||m2(s,e);return n}function Uy(t,e){if(e._queryParams.loadsAllData())return kl(t);{const s=e._queryIdentifier;return t.views.get(s)}}function zy(t,e){return Uy(t,e)!=null}function _r(t){return kl(t)!=null}function kl(t){for(const e of t.views.values())if(e.query._queryParams.loadsAllData())return e;return null}/**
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
 */let il;function C2(t){M(!il,"__referenceConstructor has already been defined"),il=t}function S2(){return M(il,"Reference.ts has not been loaded"),il}let I2=1;class $g{constructor(e){this.listenProvider_=e,this.syncPointTree_=new we(null),this.pendingWriteTree_=e2(),this.tagToQueryMap=new Map,this.queryToTagMap=new Map}}function hh(t,e,n,s,a){return jC(t.pendingWriteTree_,e,n,s,a),a?Gi(t,new Wr(sh(),e,n)):[]}function T2(t,e,n,s){HC(t.pendingWriteTree_,e,n,s);const a=we.fromObject(n);return Gi(t,new Bi(sh(),e,a))}function ur(t,e,n=!1){const s=WC(t.pendingWriteTree_,e);if($C(t.pendingWriteTree_,e)){let l=new we(null);return s.snap!=null?l=l.set(ue(),!0):Ye(s.children,c=>{l=l.set(new he(c),!0)}),Gi(t,new Ja(s.path,l,n))}else return[]}function co(t,e,n){return Gi(t,new Wr(oh(),e,n))}function R2(t,e,n){const s=we.fromObject(n);return Gi(t,new Bi(oh(),e,s))}function N2(t,e){return Gi(t,new no(oh(),e))}function P2(t,e,n){const s=fh(t,n);if(s){const a=ph(s),l=a.path,c=a.queryId,f=lt(l,e),p=new no(ah(c),f);return mh(t,l,p)}else return[]}function sl(t,e,n,s,a=!1){const l=e._path,c=t.syncPointTree_.get(l);let f=[];if(c&&(e._queryIdentifier==="default"||zy(c,e))){const p=E2(c,e,n,s);w2(c)&&(t.syncPointTree_=t.syncPointTree_.remove(l));const g=p.removed;if(f=p.events,!a){const y=g.findIndex(w=>w._queryParams.loadsAllData())!==-1,v=t.syncPointTree_.findOnPath(l,(w,N)=>_r(N));if(y&&!v){const w=t.syncPointTree_.subtree(l);if(!w.isEmpty()){const N=O2(w);for(let D=0;D<N.length;++D){const U=N[D],z=U.query,fe=Hy(t,U);t.listenProvider_.startListening(qs(z),ro(t,z),fe.hashFn,fe.onComplete)}}}!v&&g.length>0&&!s&&(y?t.listenProvider_.stopListening(qs(e),null):g.forEach(w=>{const N=t.queryToTagMap.get(Cl(w));t.listenProvider_.stopListening(qs(w),N)}))}M2(t,g)}return f}function By(t,e,n,s){const a=fh(t,s);if(a!=null){const l=ph(a),c=l.path,f=l.queryId,p=lt(c,e),g=new Wr(ah(f),p,n);return mh(t,c,g)}else return[]}function A2(t,e,n,s){const a=fh(t,s);if(a){const l=ph(a),c=l.path,f=l.queryId,p=lt(c,e),g=we.fromObject(n),y=new Bi(ah(f),p,g);return mh(t,c,y)}else return[]}function Pd(t,e,n,s=!1){const a=e._path;let l=null,c=!1;t.syncPointTree_.foreachOnPath(a,(w,N)=>{const D=lt(w,a);l=l||fr(N,D),c=c||_r(N)});let f=t.syncPointTree_.get(a);f?(c=c||_r(f),l=l||fr(f,ue())):(f=new Dy,t.syncPointTree_=t.syncPointTree_.set(a,f));let p;l!=null?p=!0:(p=!1,l=K.EMPTY_NODE,t.syncPointTree_.subtree(a).foreachChild((N,D)=>{const U=fr(D,ue());U&&(l=l.updateImmediateChild(N,U))}));const g=zy(f,e);if(!g&&!e._queryParams.loadsAllData()){const w=Cl(e);M(!t.queryToTagMap.has(w),"View does not exist, but we have a tag");const N=b2();t.queryToTagMap.set(w,N),t.tagToQueryMap.set(N,w)}const y=wl(t.pendingWriteTree_,a);let v=k2(f,e,n,y,l,p);if(!g&&!c&&!s){const w=Uy(f,e);v=v.concat(D2(t,e,w))}return v}function El(t,e,n){const a=t.pendingWriteTree_,l=t.syncPointTree_.findOnPath(e,(c,f)=>{const p=lt(c,e),g=fr(f,p);if(g)return g});return Py(a,e,l,n,!0)}function x2(t,e){const n=e._path;let s=null;t.syncPointTree_.foreachOnPath(n,(g,y)=>{const v=lt(g,n);s=s||fr(y,v)});let a=t.syncPointTree_.get(n);a?s=s||fr(a,ue()):(a=new Dy,t.syncPointTree_=t.syncPointTree_.set(n,a));const l=s!=null,c=l?new gr(s,!0,!1):null,f=wl(t.pendingWriteTree_,e._path),p=Ly(a,e,f,l?c.getNode():K.EMPTY_NODE,l);return p2(p)}function Gi(t,e){return Vy(e,t.syncPointTree_,null,wl(t.pendingWriteTree_,ue()))}function Vy(t,e,n,s){if(Z(t.path))return jy(t,e,n,s);{const a=e.get(ue());n==null&&a!=null&&(n=fr(a,ue()));let l=[];const c=J(t.path),f=t.operationForChild(c),p=e.children.get(c);if(p&&f){const g=n?n.getImmediateChild(c):null,y=Ay(s,c);l=l.concat(Vy(f,p,g,y))}return a&&(l=l.concat(dh(a,t,s,n))),l}}function jy(t,e,n,s){const a=e.get(ue());n==null&&a!=null&&(n=fr(a,ue()));let l=[];return e.children.inorderTraversal((c,f)=>{const p=n?n.getImmediateChild(c):null,g=Ay(s,c),y=t.operationForChild(c);y&&(l=l.concat(jy(y,f,p,g)))}),a&&(l=l.concat(dh(a,t,s,n))),l}function Hy(t,e){const n=e.query,s=ro(t,n);return{hashFn:()=>(f2(e)||K.EMPTY_NODE).hash(),onComplete:a=>{if(a==="ok")return s?P2(t,n._path,s):N2(t,n._path);{const l=TE(a,n);return sl(t,n,null,l)}}}}function ro(t,e){const n=Cl(e);return t.queryToTagMap.get(n)}function Cl(t){return t._path.toString()+"$"+t._queryIdentifier}function fh(t,e){return t.tagToQueryMap.get(e)}function ph(t){const e=t.indexOf("$");return M(e!==-1&&e<t.length-1,"Bad queryKey."),{queryId:t.substr(e+1),path:new he(t.substr(0,e))}}function mh(t,e,n){const s=t.syncPointTree_.get(e);M(s,"Missing sync point for query tag that we're tracking");const a=wl(t.pendingWriteTree_,e);return dh(s,n,a,null)}function O2(t){return t.fold((e,n,s)=>{if(n&&_r(n))return[kl(n)];{let a=[];return n&&(a=Fy(n)),Ye(s,(l,c)=>{a=a.concat(c)}),a}})}function qs(t){return t._queryParams.loadsAllData()&&!t._queryParams.isDefault()?new(S2())(t._repo,t._path):t}function M2(t,e){for(let n=0;n<e.length;++n){const s=e[n];if(!s._queryParams.loadsAllData()){const a=Cl(s),l=t.queryToTagMap.get(a);t.queryToTagMap.delete(a),t.tagToQueryMap.delete(l)}}}function b2(){return I2++}function D2(t,e,n){const s=e._path,a=ro(t,e),l=Hy(t,n),c=t.listenProvider_.startListening(qs(e),a,l.hashFn,l.onComplete),f=t.syncPointTree_.subtree(s);if(a)M(!_r(f.value),"If we're adding a query, it shouldn't be shadowed");else{const p=f.fold((g,y,v)=>{if(!Z(g)&&y&&_r(y))return[kl(y).query];{let w=[];return y&&(w=w.concat(Fy(y).map(N=>N.query))),Ye(v,(N,D)=>{w=w.concat(D)}),w}});for(let g=0;g<p.length;++g){const y=p[g];t.listenProvider_.stopListening(qs(y),ro(t,y))}}return c}/**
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
 */class gh{constructor(e){this.node_=e}getImmediateChild(e){const n=this.node_.getImmediateChild(e);return new gh(n)}node(){return this.node_}}class _h{constructor(e,n){this.syncTree_=e,this.path_=n}getImmediateChild(e){const n=Te(this.path_,e);return new _h(this.syncTree_,n)}node(){return El(this.syncTree_,this.path_)}}const L2=function(t){return t=t||{},t.timestamp=t.timestamp||new Date().getTime(),t},qg=function(t,e,n){if(!t||typeof t!="object")return t;if(M(".sv"in t,"Unexpected leaf node or priority contents"),typeof t[".sv"]=="string")return F2(t[".sv"],e,n);if(typeof t[".sv"]=="object")return U2(t[".sv"],e);M(!1,"Unexpected server value: "+JSON.stringify(t,null,2))},F2=function(t,e,n){switch(t){case"timestamp":return n.timestamp;default:M(!1,"Unexpected server value: "+t)}},U2=function(t,e,n){t.hasOwnProperty("increment")||M(!1,"Unexpected server value: "+JSON.stringify(t,null,2));const s=t.increment;typeof s!="number"&&M(!1,"Unexpected increment value: "+s);const a=e.node();if(M(a!==null&&typeof a<"u","Expected ChildrenNode.EMPTY_NODE for nulls"),!a.isLeafNode())return s;const c=a.getValue();return typeof c!="number"?s:c+s},Wy=function(t,e,n,s){return vh(e,new _h(n,t),s)},yh=function(t,e,n){return vh(t,new gh(e),n)};function vh(t,e,n){const s=t.getPriority().val(),a=qg(s,e.getImmediateChild(".priority"),n);let l;if(t.isLeafNode()){const c=t,f=qg(c.getValue(),e,n);return f!==c.getValue()||a!==c.getPriority().val()?new Ke(f,Ae(a)):t}else{const c=t;return l=c,a!==c.getPriority().val()&&(l=l.updatePriority(new Ke(a))),c.forEachChild(ke,(f,p)=>{const g=vh(p,e.getImmediateChild(f),n);g!==p&&(l=l.updateImmediateChild(f,g))}),l}}/**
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
 */class wh{constructor(e="",n=null,s={children:{},childCount:0}){this.name=e,this.parent=n,this.node=s}}function Sl(t,e){let n=e instanceof he?e:new he(e),s=t,a=J(n);for(;a!==null;){const l=jr(s.node.children,a)||{children:{},childCount:0};s=new wh(a,s,l),n=_e(n),a=J(n)}return s}function ri(t){return t.node.value}function kh(t,e){t.node.value=e,Ad(t)}function $y(t){return t.node.childCount>0}function z2(t){return ri(t)===void 0&&!$y(t)}function Il(t,e){Ye(t.node.children,(n,s)=>{e(new wh(n,t,s))})}function qy(t,e,n,s){n&&e(t),Il(t,a=>{qy(a,e,!0)})}function B2(t,e,n){let s=t.parent;for(;s!==null;){if(e(s))return!0;s=s.parent}return!1}function ho(t){return new he(t.parent===null?t.name:ho(t.parent)+"/"+t.name)}function Ad(t){t.parent!==null&&V2(t.parent,t.name,t)}function V2(t,e,n){const s=z2(n),a=sn(t.node.children,e);s&&a?(delete t.node.children[e],t.node.childCount--,Ad(t)):!s&&!a&&(t.node.children[e]=n.node,t.node.childCount++,Ad(t))}/**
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
 */const j2=/[\[\].#$\/\u0000-\u001F\u007F]/,H2=/[\[\].#$\u0000-\u001F\u007F]/,Jc=10*1024*1024,Tl=function(t){return typeof t=="string"&&t.length!==0&&!j2.test(t)},Ky=function(t){return typeof t=="string"&&t.length!==0&&!H2.test(t)},W2=function(t){return t&&(t=t.replace(/^\/*\.info(\/|$)/,"/")),Ky(t)},io=function(t){return t===null||typeof t=="string"||typeof t=="number"&&!ml(t)||t&&typeof t=="object"&&sn(t,".sv")},_n=function(t,e,n,s){s&&e===void 0||fo(Hr(t,"value"),e,n)},fo=function(t,e,n){const s=n instanceof he?new oC(n,t):n;if(e===void 0)throw new Error(t+"contains undefined "+Fr(s));if(typeof e=="function")throw new Error(t+"contains a function "+Fr(s)+" with contents = "+e.toString());if(ml(e))throw new Error(t+"contains "+e.toString()+" "+Fr(s));if(typeof e=="string"&&e.length>Jc/3&&fl(e)>Jc)throw new Error(t+"contains a string greater than "+Jc+" utf8 bytes "+Fr(s)+" ('"+e.substring(0,50)+"...')");if(e&&typeof e=="object"){let a=!1,l=!1;if(Ye(e,(c,f)=>{if(c===".value")a=!0;else if(c!==".priority"&&c!==".sv"&&(l=!0,!Tl(c)))throw new Error(t+" contains an invalid key ("+c+") "+Fr(s)+`.  Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`);aC(s,c),fo(t,f,s),lC(s)}),a&&l)throw new Error(t+' contains ".value" child '+Fr(s)+" in addition to actual children.")}},$2=function(t,e){let n,s;for(n=0;n<e.length;n++){s=e[n];const l=Js(s);for(let c=0;c<l.length;c++)if(!(l[c]===".priority"&&c===l.length-1)){if(!Tl(l[c]))throw new Error(t+"contains an invalid key ("+l[c]+") in path "+s.toString()+`. Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`)}}e.sort(sC);let a=null;for(n=0;n<e.length;n++){if(s=e[n],a!==null&&zt(a,s))throw new Error(t+"contains a path "+a.toString()+" that is ancestor of another path "+s.toString());a=s}},Gy=function(t,e,n,s){const a=Hr(t,"values");if(!(e&&typeof e=="object")||Array.isArray(e))throw new Error(a+" must be an object containing the children to replace.");const l=[];Ye(e,(c,f)=>{const p=new he(c);if(fo(a,f,Te(n,p)),Jd(p)===".priority"&&!io(f))throw new Error(a+"contains an invalid value for '"+p.toString()+"', which must be a valid Firebase priority (a string, finite number, server value, or null).");l.push(p)}),$2(a,l)},Eh=function(t,e,n){if(ml(e))throw new Error(Hr(t,"priority")+"is "+e.toString()+", but must be a valid Firebase priority (a string, finite number, server value, or null).");if(!io(e))throw new Error(Hr(t,"priority")+"must be a valid Firebase priority (a string, finite number, server value, or null).")},po=function(t,e,n,s){if(n!==void 0&&!Tl(n))throw new Error(Hr(t,e)+'was an invalid key = "'+n+`".  Firebase keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]").`)},Rl=function(t,e,n,s){if(!(s&&n===void 0)&&!Ky(n))throw new Error(Hr(t,e)+'was an invalid path = "'+n+`". Paths must be non-empty strings and can't contain ".", "#", "$", "[", or "]"`)},q2=function(t,e,n,s){n&&(n=n.replace(/^\/*\.info(\/|$)/,"/")),Rl(t,e,n,s)},Zt=function(t,e){if(J(e)===".info")throw new Error(t+" failed = Can't modify data under /.info/")},Qy=function(t,e){const n=e.path.toString();if(typeof e.repoInfo.host!="string"||e.repoInfo.host.length===0||!Tl(e.repoInfo.namespace)&&e.repoInfo.host.split(":")[0]!=="localhost"||n.length!==0&&!W2(n))throw new Error(Hr(t,"url")+`must be a valid firebase URL and the path can't contain ".", "#", "$", "[", or "]".`)};/**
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
 */class K2{constructor(){this.eventLists_=[],this.recursionDepth_=0}}function Nl(t,e){let n=null;for(let s=0;s<e.length;s++){const a=e[s],l=a.getPath();n!==null&&!Zd(l,n.path)&&(t.eventLists_.push(n),n=null),n===null&&(n={events:[],path:l}),n.events.push(a)}n&&t.eventLists_.push(n)}function Yy(t,e,n){Nl(t,n),Xy(t,s=>Zd(s,e))}function At(t,e,n){Nl(t,n),Xy(t,s=>zt(s,e)||zt(e,s))}function Xy(t,e){t.recursionDepth_++;let n=!0;for(let s=0;s<t.eventLists_.length;s++){const a=t.eventLists_[s];if(a){const l=a.path;e(l)?(G2(t.eventLists_[s]),t.eventLists_[s]=null):n=!1}}n&&(t.eventLists_=[]),t.recursionDepth_--}function G2(t){for(let e=0;e<t.events.length;e++){const n=t.events[e];if(n!==null){t.events[e]=null;const s=n.getEventRunner();Br&&Qe("event: "+n.toString()),qi(s)}}}/**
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
 */const Jy="repo_interrupt",Q2=25;class Y2{constructor(e,n,s,a){this.repoInfo_=e,this.forceRestClient_=n,this.authTokenProvider_=s,this.appCheckProvider_=a,this.dataUpdateCount=0,this.statsListener_=null,this.eventQueue_=new K2,this.nextWriteId_=1,this.interceptServerDataCallback_=null,this.onDisconnect_=Xa(),this.transactionQueueTree_=new wh,this.persistentConnection_=null,this.key=this.repoInfo_.toURLString()}toString(){return(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host}}function X2(t,e,n){if(t.stats_=Yd(t.repoInfo_),t.forceRestClient_||AE())t.server_=new Ya(t.repoInfo_,(s,a,l,c)=>{Kg(t,s,a,l,c)},t.authTokenProvider_,t.appCheckProvider_),setTimeout(()=>Gg(t,!0),0);else{if(typeof n<"u"&&n!==null){if(typeof n!="object")throw new Error("Only objects are supported for option databaseAuthVariableOverride");try{je(n)}catch(s){throw new Error("Invalid authOverride provided: "+s)}}t.persistentConnection_=new Bt(t.repoInfo_,e,(s,a,l,c)=>{Kg(t,s,a,l,c)},s=>{Gg(t,s)},s=>{J2(t,s)},t.authTokenProvider_,t.appCheckProvider_,n),t.server_=t.persistentConnection_}t.authTokenProvider_.addTokenChangeListener(s=>{t.server_.refreshAuthToken(s)}),t.appCheckProvider_.addTokenChangeListener(s=>{t.server_.refreshAppCheckToken(s.token)}),t.statsReporter_=DE(t.repoInfo_,()=>new LC(t.stats_,t.server_)),t.infoData_=new xC,t.infoSyncTree_=new $g({startListening:(s,a,l,c)=>{let f=[];const p=t.infoData_.getNode(s._path);return p.isEmpty()||(f=co(t.infoSyncTree_,s._path,p),setTimeout(()=>{c("ok")},0)),f},stopListening:()=>{}}),Ch(t,"connected",!1),t.serverSyncTree_=new $g({startListening:(s,a,l,c)=>(t.server_.listen(s,l,a,(f,p)=>{const g=c(f,p);At(t.eventQueue_,s._path,g)}),[]),stopListening:(s,a)=>{t.server_.unlisten(s,a)}})}function Zy(t){const n=t.infoData_.getNode(new he(".info/serverTimeOffset")).val()||0;return new Date().getTime()+n}function mo(t){return L2({timestamp:Zy(t)})}function Kg(t,e,n,s,a){t.dataUpdateCount++;const l=new he(e);n=t.interceptServerDataCallback_?t.interceptServerDataCallback_(e,n):n;let c=[];if(a)if(s){const p=qa(n,g=>Ae(g));c=A2(t.serverSyncTree_,l,p,a)}else{const p=Ae(n);c=By(t.serverSyncTree_,l,p,a)}else if(s){const p=qa(n,g=>Ae(g));c=R2(t.serverSyncTree_,l,p)}else{const p=Ae(n);c=co(t.serverSyncTree_,l,p)}let f=l;c.length>0&&(f=ji(t,l)),At(t.eventQueue_,f,c)}function Gg(t,e){Ch(t,"connected",e),e===!1&&tS(t)}function J2(t,e){Ye(e,(n,s)=>{Ch(t,n,s)})}function Ch(t,e,n){const s=new he("/.info/"+e),a=Ae(n);t.infoData_.updateSnapshot(s,a);const l=co(t.infoSyncTree_,s,a);At(t.eventQueue_,s,l)}function Pl(t){return t.nextWriteId_++}function Z2(t,e,n){const s=x2(t.serverSyncTree_,e);return s!=null?Promise.resolve(s):t.server_.get(e).then(a=>{const l=Ae(a).withIndex(e._queryParams.getIndex());Pd(t.serverSyncTree_,e,n,!0);let c;if(e._queryParams.loadsAllData())c=co(t.serverSyncTree_,e._path,l);else{const f=ro(t.serverSyncTree_,e);c=By(t.serverSyncTree_,e._path,l,f)}return At(t.eventQueue_,e._path,c),sl(t.serverSyncTree_,e,n,null,!0),l},a=>(Qi(t,"get for query "+je(e)+" failed: "+a),Promise.reject(new Error(a))))}function Sh(t,e,n,s,a){Qi(t,"set",{path:e.toString(),value:n,priority:s});const l=mo(t),c=Ae(n,s),f=El(t.serverSyncTree_,e),p=yh(c,f,l),g=Pl(t),y=hh(t.serverSyncTree_,e,p,g,!0);Nl(t.eventQueue_,y),t.server_.put(e.toString(),c.val(!0),(w,N)=>{const D=w==="ok";D||rt("set at "+e+" failed: "+w);const U=ur(t.serverSyncTree_,g,!D);At(t.eventQueue_,e,U),yr(t,a,w,N)});const v=Th(t,e);ji(t,v),At(t.eventQueue_,v,[])}function eS(t,e,n,s){Qi(t,"update",{path:e.toString(),value:n});let a=!0;const l=mo(t),c={};if(Ye(n,(f,p)=>{a=!1,c[f]=Wy(Te(e,f),Ae(p),t.serverSyncTree_,l)}),a)Qe("update() called with empty data.  Don't do anything."),yr(t,s,"ok",void 0);else{const f=Pl(t),p=T2(t.serverSyncTree_,e,c,f);Nl(t.eventQueue_,p),t.server_.merge(e.toString(),n,(g,y)=>{const v=g==="ok";v||rt("update at "+e+" failed: "+g);const w=ur(t.serverSyncTree_,f,!v),N=w.length>0?ji(t,e):e;At(t.eventQueue_,N,w),yr(t,s,g,y)}),Ye(n,g=>{const y=Th(t,Te(e,g));ji(t,y)}),At(t.eventQueue_,e,[])}}function tS(t){Qi(t,"onDisconnectEvents");const e=mo(t),n=Xa();Cd(t.onDisconnect_,ue(),(a,l)=>{const c=Wy(a,l,t.serverSyncTree_,e);Ki(n,a,c)});let s=[];Cd(n,ue(),(a,l)=>{s=s.concat(co(t.serverSyncTree_,a,l));const c=Th(t,a);ji(t,c)}),t.onDisconnect_=Xa(),At(t.eventQueue_,ue(),s)}function nS(t,e,n){t.server_.onDisconnectCancel(e.toString(),(s,a)=>{s==="ok"&&Ed(t.onDisconnect_,e),yr(t,n,s,a)})}function Qg(t,e,n,s){const a=Ae(n);t.server_.onDisconnectPut(e.toString(),a.val(!0),(l,c)=>{l==="ok"&&Ki(t.onDisconnect_,e,a),yr(t,s,l,c)})}function rS(t,e,n,s,a){const l=Ae(n,s);t.server_.onDisconnectPut(e.toString(),l.val(!0),(c,f)=>{c==="ok"&&Ki(t.onDisconnect_,e,l),yr(t,a,c,f)})}function iS(t,e,n,s){if($a(n)){Qe("onDisconnect().update() called with empty data.  Don't do anything."),yr(t,s,"ok",void 0);return}t.server_.onDisconnectMerge(e.toString(),n,(a,l)=>{a==="ok"&&Ye(n,(c,f)=>{const p=Ae(f);Ki(t.onDisconnect_,Te(e,c),p)}),yr(t,s,a,l)})}function sS(t,e,n){let s;J(e._path)===".info"?s=Pd(t.infoSyncTree_,e,n):s=Pd(t.serverSyncTree_,e,n),Yy(t.eventQueue_,e._path,s)}function xd(t,e,n){let s;J(e._path)===".info"?s=sl(t.infoSyncTree_,e,n):s=sl(t.serverSyncTree_,e,n),Yy(t.eventQueue_,e._path,s)}function ev(t){t.persistentConnection_&&t.persistentConnection_.interrupt(Jy)}function oS(t){t.persistentConnection_&&t.persistentConnection_.resume(Jy)}function Qi(t,...e){let n="";t.persistentConnection_&&(n=t.persistentConnection_.id+":"),Qe(n,...e)}function yr(t,e,n,s){e&&qi(()=>{if(n==="ok")e(null);else{const a=(n||"error").toUpperCase();let l=a;s&&(l+=": "+s);const c=new Error(l);c.code=a,e(c)}})}function aS(t,e,n,s,a,l){Qi(t,"transaction on "+e);const c={path:e,update:n,onComplete:s,status:null,order:Q_(),applyLocally:l,retryCount:0,unwatcher:a,abortReason:null,currentWriteId:null,currentInputSnapshot:null,currentOutputSnapshotRaw:null,currentOutputSnapshotResolved:null},f=Ih(t,e,void 0);c.currentInputSnapshot=f;const p=c.update(f.val());if(p===void 0)c.unwatcher(),c.currentOutputSnapshotRaw=null,c.currentOutputSnapshotResolved=null,c.onComplete&&c.onComplete(null,!1,c.currentInputSnapshot);else{fo("transaction failed: Data returned ",p,c.path),c.status=0;const g=Sl(t.transactionQueueTree_,e),y=ri(g)||[];y.push(c),kh(g,y);let v;typeof p=="object"&&p!==null&&sn(p,".priority")?(v=jr(p,".priority"),M(io(v),"Invalid priority returned by transaction. Priority must be a valid string, finite number, server value, or null.")):v=(El(t.serverSyncTree_,e)||K.EMPTY_NODE).getPriority().val();const w=mo(t),N=Ae(p,v),D=yh(N,f,w);c.currentOutputSnapshotRaw=N,c.currentOutputSnapshotResolved=D,c.currentWriteId=Pl(t);const U=hh(t.serverSyncTree_,e,D,c.currentWriteId,c.applyLocally);At(t.eventQueue_,e,U),Al(t,t.transactionQueueTree_)}}function Ih(t,e,n){return El(t.serverSyncTree_,e,n)||K.EMPTY_NODE}function Al(t,e=t.transactionQueueTree_){if(e||xl(t,e),ri(e)){const n=nv(t,e);M(n.length>0,"Sending zero length transaction queue"),n.every(a=>a.status===0)&&lS(t,ho(e),n)}else $y(e)&&Il(e,n=>{Al(t,n)})}function lS(t,e,n){const s=n.map(g=>g.currentWriteId),a=Ih(t,e,s);let l=a;const c=a.hash();for(let g=0;g<n.length;g++){const y=n[g];M(y.status===0,"tryToSendTransactionQueue_: items in queue should all be run."),y.status=1,y.retryCount++;const v=lt(e,y.path);l=l.updateChild(v,y.currentOutputSnapshotRaw)}const f=l.val(!0),p=e;t.server_.put(p.toString(),f,g=>{Qi(t,"transaction put response",{path:p.toString(),status:g});let y=[];if(g==="ok"){const v=[];for(let w=0;w<n.length;w++)n[w].status=2,y=y.concat(ur(t.serverSyncTree_,n[w].currentWriteId)),n[w].onComplete&&v.push(()=>n[w].onComplete(null,!0,n[w].currentOutputSnapshotResolved)),n[w].unwatcher();xl(t,Sl(t.transactionQueueTree_,e)),Al(t,t.transactionQueueTree_),At(t.eventQueue_,e,y);for(let w=0;w<v.length;w++)qi(v[w])}else{if(g==="datastale")for(let v=0;v<n.length;v++)n[v].status===3?n[v].status=4:n[v].status=0;else{rt("transaction at "+p.toString()+" failed: "+g);for(let v=0;v<n.length;v++)n[v].status=4,n[v].abortReason=g}ji(t,e)}},c)}function ji(t,e){const n=tv(t,e),s=ho(n),a=nv(t,n);return uS(t,a,s),s}function uS(t,e,n){if(e.length===0)return;const s=[];let a=[];const c=e.filter(f=>f.status===0).map(f=>f.currentWriteId);for(let f=0;f<e.length;f++){const p=e[f],g=lt(n,p.path);let y=!1,v;if(M(g!==null,"rerunTransactionsUnderNode_: relativePath should not be null."),p.status===4)y=!0,v=p.abortReason,a=a.concat(ur(t.serverSyncTree_,p.currentWriteId,!0));else if(p.status===0)if(p.retryCount>=Q2)y=!0,v="maxretry",a=a.concat(ur(t.serverSyncTree_,p.currentWriteId,!0));else{const w=Ih(t,p.path,c);p.currentInputSnapshot=w;const N=e[f].update(w.val());if(N!==void 0){fo("transaction failed: Data returned ",N,p.path);let D=Ae(N);typeof N=="object"&&N!=null&&sn(N,".priority")||(D=D.updatePriority(w.getPriority()));const z=p.currentWriteId,fe=mo(t),de=yh(D,w,fe);p.currentOutputSnapshotRaw=D,p.currentOutputSnapshotResolved=de,p.currentWriteId=Pl(t),c.splice(c.indexOf(z),1),a=a.concat(hh(t.serverSyncTree_,p.path,de,p.currentWriteId,p.applyLocally)),a=a.concat(ur(t.serverSyncTree_,z,!0))}else y=!0,v="nodata",a=a.concat(ur(t.serverSyncTree_,p.currentWriteId,!0))}At(t.eventQueue_,n,a),a=[],y&&(e[f].status=2,(function(w){setTimeout(w,Math.floor(0))})(e[f].unwatcher),e[f].onComplete&&(v==="nodata"?s.push(()=>e[f].onComplete(null,!1,e[f].currentInputSnapshot)):s.push(()=>e[f].onComplete(new Error(v),!1,null))))}xl(t,t.transactionQueueTree_);for(let f=0;f<s.length;f++)qi(s[f]);Al(t,t.transactionQueueTree_)}function tv(t,e){let n,s=t.transactionQueueTree_;for(n=J(e);n!==null&&ri(s)===void 0;)s=Sl(s,n),e=_e(e),n=J(e);return s}function nv(t,e){const n=[];return rv(t,e,n),n.sort((s,a)=>s.order-a.order),n}function rv(t,e,n){const s=ri(e);if(s)for(let a=0;a<s.length;a++)n.push(s[a]);Il(e,a=>{rv(t,a,n)})}function xl(t,e){const n=ri(e);if(n){let s=0;for(let a=0;a<n.length;a++)n[a].status!==2&&(n[s]=n[a],s++);n.length=s,kh(e,n.length>0?n:void 0)}Il(e,s=>{xl(t,s)})}function Th(t,e){const n=ho(tv(t,e)),s=Sl(t.transactionQueueTree_,e);return B2(s,a=>{Zc(t,a)}),Zc(t,s),qy(s,a=>{Zc(t,a)}),n}function Zc(t,e){const n=ri(e);if(n){const s=[];let a=[],l=-1;for(let c=0;c<n.length;c++)n[c].status===3||(n[c].status===1?(M(l===c-1,"All SENT items should be at beginning of queue."),l=c,n[c].status=3,n[c].abortReason="set"):(M(n[c].status===0,"Unexpected transaction status in abort"),n[c].unwatcher(),a=a.concat(ur(t.serverSyncTree_,n[c].currentWriteId,!0)),n[c].onComplete&&s.push(n[c].onComplete.bind(null,new Error("set"),!1,null))));l===-1?kh(e,void 0):n.length=l+1,At(t.eventQueue_,ho(e),a);for(let c=0;c<s.length;c++)qi(s[c])}}/**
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
 */function cS(t){let e="";const n=t.split("/");for(let s=0;s<n.length;s++)if(n[s].length>0){let a=n[s];try{a=decodeURIComponent(a.replace(/\+/g," "))}catch{}e+="/"+a}return e}function dS(t){const e={};t.charAt(0)==="?"&&(t=t.substring(1));for(const n of t.split("&")){if(n.length===0)continue;const s=n.split("=");s.length===2?e[decodeURIComponent(s[0])]=decodeURIComponent(s[1]):rt(`Invalid query segment '${n}' in query '${t}'`)}return e}const Od=function(t,e){const n=hS(t),s=n.namespace;n.domain==="firebase.com"&&gn(n.host+" is no longer supported. Please use <YOUR FIREBASE>.firebaseio.com instead"),(!s||s==="undefined")&&n.domain!=="localhost"&&gn("Cannot parse Firebase url. Please use https://<YOUR FIREBASE>.firebaseio.com"),n.secure||kE();const a=n.scheme==="ws"||n.scheme==="wss";return{repoInfo:new uy(n.host,n.secure,s,a,e,"",s!==n.subdomain),path:new he(n.pathString)}},hS=function(t){let e="",n="",s="",a="",l="",c=!0,f="https",p=443;if(typeof t=="string"){let g=t.indexOf("//");g>=0&&(f=t.substring(0,g-1),t=t.substring(g+2));let y=t.indexOf("/");y===-1&&(y=t.length);let v=t.indexOf("?");v===-1&&(v=t.length),e=t.substring(0,Math.min(y,v)),y<v&&(a=cS(t.substring(y,v)));const w=dS(t.substring(Math.min(t.length,v)));g=e.indexOf(":"),g>=0?(c=f==="https"||f==="wss",p=parseInt(e.substring(g+1),10)):g=e.length;const N=e.slice(0,g);if(N.toLowerCase()==="localhost")n="localhost";else if(N.split(".").length<=2)n=N;else{const D=e.indexOf(".");s=e.substring(0,D).toLowerCase(),n=e.substring(D+1),l=s}"ns"in w&&(l=w.ns)}return{host:e,port:p,domain:n,subdomain:s,secure:c,scheme:f,pathString:a,namespace:l}};/**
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
 */const Yg="-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz",fS=(function(){let t=0;const e=[];return function(n){const s=n===t;t=n;let a;const l=new Array(8);for(a=7;a>=0;a--)l[a]=Yg.charAt(n%64),n=Math.floor(n/64);M(n===0,"Cannot push at time == 0");let c=l.join("");if(s){for(a=11;a>=0&&e[a]===63;a--)e[a]=0;e[a]++}else for(a=0;a<12;a++)e[a]=Math.floor(Math.random()*64);for(a=0;a<12;a++)c+=Yg.charAt(e[a]);return M(c.length===20,"nextPushId: Length should be 20."),c}})();/**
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
 */class iv{constructor(e,n,s,a){this.eventType=e,this.eventRegistration=n,this.snapshot=s,this.prevName=a}getPath(){const e=this.snapshot.ref;return this.eventType==="value"?e._path:e.parent._path}getEventType(){return this.eventType}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.getPath().toString()+":"+this.eventType+":"+je(this.snapshot.exportVal())}}class sv{constructor(e,n,s){this.eventRegistration=e,this.error=n,this.path=s}getPath(){return this.path}getEventType(){return"cancel"}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.path.toString()+":cancel"}}/**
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
 */class Rh{constructor(e,n){this.snapshotCallback=e,this.cancelCallback=n}onValue(e,n){this.snapshotCallback.call(null,e,n)}onCancel(e){return M(this.hasCancelCallback,"Raising a cancel event on a listener with no cancel callback"),this.cancelCallback.call(null,e)}get hasCancelCallback(){return!!this.cancelCallback}matches(e){return this.snapshotCallback===e.snapshotCallback||this.snapshotCallback.userCallback!==void 0&&this.snapshotCallback.userCallback===e.snapshotCallback.userCallback&&this.snapshotCallback.context===e.snapshotCallback.context}}/**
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
 */class ov{constructor(e,n){this._repo=e,this._path=n}cancel(){const e=new Pt;return nS(this._repo,this._path,e.wrapCallback(()=>{})),e.promise}remove(){Zt("OnDisconnect.remove",this._path);const e=new Pt;return Qg(this._repo,this._path,null,e.wrapCallback(()=>{})),e.promise}set(e){Zt("OnDisconnect.set",this._path),_n("OnDisconnect.set",e,this._path,!1);const n=new Pt;return Qg(this._repo,this._path,e,n.wrapCallback(()=>{})),n.promise}setWithPriority(e,n){Zt("OnDisconnect.setWithPriority",this._path),_n("OnDisconnect.setWithPriority",e,this._path,!1),Eh("OnDisconnect.setWithPriority",n);const s=new Pt;return rS(this._repo,this._path,e,n,s.wrapCallback(()=>{})),s.promise}update(e){Zt("OnDisconnect.update",this._path),Gy("OnDisconnect.update",e,this._path);const n=new Pt;return iS(this._repo,this._path,e,n.wrapCallback(()=>{})),n.promise}}/**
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
 */class Et{constructor(e,n,s,a){this._repo=e,this._path=n,this._queryParams=s,this._orderByCalled=a}get key(){return Z(this._path)?null:Jd(this._path)}get ref(){return new Vt(this._repo,this._path)}get _queryIdentifier(){const e=Dg(this._queryParams),n=Gd(e);return n==="{}"?"default":n}get _queryObject(){return Dg(this._queryParams)}isEqual(e){if(e=ce(e),!(e instanceof Et))return!1;const n=this._repo===e._repo,s=Zd(this._path,e._path),a=this._queryIdentifier===e._queryIdentifier;return n&&s&&a}toJSON(){return this.toString()}toString(){return this._repo.toString()+iC(this._path)}}function Ol(t,e){if(t._orderByCalled===!0)throw new Error(e+": You can't combine multiple orderBy calls.")}function kr(t){let e=null,n=null;if(t.hasStart()&&(e=t.getIndexStartValue()),t.hasEnd()&&(n=t.getIndexEndValue()),t.getIndex()===pn){const s="Query: When ordering by key, you may only pass one argument to startAt(), endAt(), or equalTo().",a="Query: When ordering by key, the argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() must be a string.";if(t.hasStart()){if(t.getIndexStartName()!==pr)throw new Error(s);if(typeof e!="string")throw new Error(a)}if(t.hasEnd()){if(t.getIndexEndName()!==Dn)throw new Error(s);if(typeof n!="string")throw new Error(a)}}else if(t.getIndex()===ke){if(e!=null&&!io(e)||n!=null&&!io(n))throw new Error("Query: When ordering by priority, the first argument passed to startAt(), startAfter() endAt(), endBefore(), or equalTo() must be a valid priority value (null, a number, or a string).")}else if(M(t.getIndex()instanceof nh||t.getIndex()===rh,"unknown index type."),e!=null&&typeof e=="object"||n!=null&&typeof n=="object")throw new Error("Query: First argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() cannot be an object.")}function Ml(t){if(t.hasStart()&&t.hasEnd()&&t.hasLimit()&&!t.hasAnchoredLimit())throw new Error("Query: Can't combine startAt(), startAfter(), endAt(), endBefore(), and limit(). Use limitToFirst() or limitToLast() instead.")}class Vt extends Et{constructor(e,n){super(e,n,new _l,!1)}get parent(){const e=yy(this._path);return e===null?null:new Vt(this._repo,e)}get root(){let e=this;for(;e.parent!==null;)e=e.parent;return e}}class vr{constructor(e,n,s){this._node=e,this.ref=n,this._index=s}get priority(){return this._node.getPriority().val()}get key(){return this.ref.key}get size(){return this._node.numChildren()}child(e){const n=new he(e),s=qr(this.ref,e);return new vr(this._node.getChild(n),s,ke)}exists(){return!this._node.isEmpty()}exportVal(){return this._node.val(!0)}forEach(e){return this._node.isLeafNode()?!1:!!this._node.forEachChild(this._index,(s,a)=>e(new vr(a,qr(this.ref,s),ke)))}hasChild(e){const n=new he(e);return!this._node.getChild(n).isEmpty()}hasChildren(){return this._node.isLeafNode()?!1:!this._node.isEmpty()}toJSON(){return this.exportVal()}val(){return this._node.val()}}function av(t,e){return t=ce(t),t._checkNotDeleted("ref"),e!==void 0?qr(t._root,e):t._root}function pS(t,e){t=ce(t),t._checkNotDeleted("refFromURL");const n=Od(e,t._repo.repoInfo_.nodeAdmin);Qy("refFromURL",n);const s=n.repoInfo;return!t._repo.repoInfo_.isCustomHost()&&s.host!==t._repo.repoInfo_.host&&gn("refFromURL: Host name does not match the current database: (found "+s.host+" but expected "+t._repo.repoInfo_.host+")"),av(t,n.path.toString())}function qr(t,e){return t=ce(t),J(t._path)===null?q2("child","path",e,!1):Rl("child","path",e,!1),new Vt(t._repo,Te(t._path,e))}function mS(t){return t=ce(t),new ov(t._repo,t._path)}function gS(t,e){t=ce(t),Zt("push",t._path),_n("push",e,t._path,!0);const n=Zy(t._repo),s=fS(n),a=qr(t,s),l=qr(t,s);let c;return e!=null?c=Nh(l,e).then(()=>l):c=Promise.resolve(l),a.then=c.then.bind(c),a.catch=c.then.bind(c,void 0),a}function _S(t){return Zt("remove",t._path),Nh(t,null)}function Nh(t,e){t=ce(t),Zt("set",t._path),_n("set",e,t._path,!1);const n=new Pt;return Sh(t._repo,t._path,e,null,n.wrapCallback(()=>{})),n.promise}function yS(t,e){t=ce(t),Zt("setPriority",t._path),Eh("setPriority",e);const n=new Pt;return Sh(t._repo,Te(t._path,".priority"),e,null,n.wrapCallback(()=>{})),n.promise}function vS(t,e,n){if(Zt("setWithPriority",t._path),_n("setWithPriority",e,t._path,!1),Eh("setWithPriority",n),t.key===".length"||t.key===".keys")throw"setWithPriority failed: "+t.key+" is a read-only object.";const s=new Pt;return Sh(t._repo,t._path,e,n,s.wrapCallback(()=>{})),s.promise}function wS(t,e){Gy("update",e,t._path);const n=new Pt;return eS(t._repo,t._path,e,n.wrapCallback(()=>{})),n.promise}function kS(t){t=ce(t);const e=new Rh(()=>{}),n=new go(e);return Z2(t._repo,t,n).then(s=>new vr(s,new Vt(t._repo,t._path),t._queryParams.getIndex()))}class go{constructor(e){this.callbackContext=e}respondsTo(e){return e==="value"}createEvent(e,n){const s=n._queryParams.getIndex();return new iv("value",this,new vr(e.snapshotNode,new Vt(n._repo,n._path),s))}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,null)}createCancelEvent(e,n){return this.callbackContext.hasCancelCallback?new sv(this,e,n):null}matches(e){return e instanceof go?!e.callbackContext||!this.callbackContext?!0:e.callbackContext.matches(this.callbackContext):!1}hasAnyCallback(){return this.callbackContext!==null}}class bl{constructor(e,n){this.eventType=e,this.callbackContext=n}respondsTo(e){let n=e==="children_added"?"child_added":e;return n=n==="children_removed"?"child_removed":n,this.eventType===n}createCancelEvent(e,n){return this.callbackContext.hasCancelCallback?new sv(this,e,n):null}createEvent(e,n){M(e.childName!=null,"Child events should have a childName.");const s=qr(new Vt(n._repo,n._path),e.childName),a=n._queryParams.getIndex();return new iv(e.type,this,new vr(e.snapshotNode,s,a),e.prevName)}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,e.prevName)}matches(e){return e instanceof bl?this.eventType===e.eventType&&(!this.callbackContext||!e.callbackContext||this.callbackContext.matches(e.callbackContext)):!1}hasAnyCallback(){return!!this.callbackContext}}function _o(t,e,n,s,a){let l;if(typeof s=="object"&&(l=void 0,a=s),typeof s=="function"&&(l=s),a&&a.onlyOnce){const p=n,g=(y,v)=>{xd(t._repo,t,f),p(y,v)};g.userCallback=n.userCallback,g.context=n.context,n=g}const c=new Rh(n,l||void 0),f=e==="value"?new go(c):new bl(e,c);return sS(t._repo,t,f),()=>xd(t._repo,t,f)}function lv(t,e,n,s){return _o(t,"value",e,n,s)}function ES(t,e,n,s){return _o(t,"child_added",e,n,s)}function CS(t,e,n,s){return _o(t,"child_changed",e,n,s)}function SS(t,e,n,s){return _o(t,"child_moved",e,n,s)}function IS(t,e,n,s){return _o(t,"child_removed",e,n,s)}function TS(t,e,n){let s=null;const a=n?new Rh(n):null;e==="value"?s=new go(a):e&&(s=new bl(e,a)),xd(t._repo,t,s)}class jt{}class uv extends jt{constructor(e,n){super(),this._value=e,this._key=n,this.type="endAt"}_apply(e){_n("endAt",this._value,e._path,!0);const n=kd(e._queryParams,this._value,this._key);if(Ml(n),kr(n),e._queryParams.hasEnd())throw new Error("endAt: Starting point was already set (by another call to endAt, endBefore or equalTo).");return new Et(e._repo,e._path,n,e._orderByCalled)}}function RS(t,e){return po("endAt","key",e),new uv(t,e)}class NS extends jt{constructor(e,n){super(),this._value=e,this._key=n,this.type="endBefore"}_apply(e){_n("endBefore",this._value,e._path,!1);const n=AC(e._queryParams,this._value,this._key);if(Ml(n),kr(n),e._queryParams.hasEnd())throw new Error("endBefore: Starting point was already set (by another call to endAt, endBefore or equalTo).");return new Et(e._repo,e._path,n,e._orderByCalled)}}function PS(t,e){return po("endBefore","key",e),new NS(t,e)}class cv extends jt{constructor(e,n){super(),this._value=e,this._key=n,this.type="startAt"}_apply(e){_n("startAt",this._value,e._path,!0);const n=wd(e._queryParams,this._value,this._key);if(Ml(n),kr(n),e._queryParams.hasStart())throw new Error("startAt: Starting point was already set (by another call to startAt, startBefore or equalTo).");return new Et(e._repo,e._path,n,e._orderByCalled)}}function AS(t=null,e){return po("startAt","key",e),new cv(t,e)}class xS extends jt{constructor(e,n){super(),this._value=e,this._key=n,this.type="startAfter"}_apply(e){_n("startAfter",this._value,e._path,!1);const n=PC(e._queryParams,this._value,this._key);if(Ml(n),kr(n),e._queryParams.hasStart())throw new Error("startAfter: Starting point was already set (by another call to startAt, startAfter, or equalTo).");return new Et(e._repo,e._path,n,e._orderByCalled)}}function OS(t,e){return po("startAfter","key",e),new xS(t,e)}class MS extends jt{constructor(e){super(),this._limit=e,this.type="limitToFirst"}_apply(e){if(e._queryParams.hasLimit())throw new Error("limitToFirst: Limit was already set (by another call to limitToFirst or limitToLast).");return new Et(e._repo,e._path,RC(e._queryParams,this._limit),e._orderByCalled)}}function bS(t){if(typeof t!="number"||Math.floor(t)!==t||t<=0)throw new Error("limitToFirst: First argument must be a positive integer.");return new MS(t)}class DS extends jt{constructor(e){super(),this._limit=e,this.type="limitToLast"}_apply(e){if(e._queryParams.hasLimit())throw new Error("limitToLast: Limit was already set (by another call to limitToFirst or limitToLast).");return new Et(e._repo,e._path,NC(e._queryParams,this._limit),e._orderByCalled)}}function LS(t){if(typeof t!="number"||Math.floor(t)!==t||t<=0)throw new Error("limitToLast: First argument must be a positive integer.");return new DS(t)}class FS extends jt{constructor(e){super(),this._path=e,this.type="orderByChild"}_apply(e){Ol(e,"orderByChild");const n=new he(this._path);if(Z(n))throw new Error("orderByChild: cannot pass in empty path. Use orderByValue() instead.");const s=new nh(n),a=yl(e._queryParams,s);return kr(a),new Et(e._repo,e._path,a,!0)}}function US(t){if(t==="$key")throw new Error('orderByChild: "$key" is invalid.  Use orderByKey() instead.');if(t==="$priority")throw new Error('orderByChild: "$priority" is invalid.  Use orderByPriority() instead.');if(t==="$value")throw new Error('orderByChild: "$value" is invalid.  Use orderByValue() instead.');return Rl("orderByChild","path",t,!1),new FS(t)}class zS extends jt{constructor(){super(...arguments),this.type="orderByKey"}_apply(e){Ol(e,"orderByKey");const n=yl(e._queryParams,pn);return kr(n),new Et(e._repo,e._path,n,!0)}}function BS(){return new zS}class VS extends jt{constructor(){super(...arguments),this.type="orderByPriority"}_apply(e){Ol(e,"orderByPriority");const n=yl(e._queryParams,ke);return kr(n),new Et(e._repo,e._path,n,!0)}}function jS(){return new VS}class HS extends jt{constructor(){super(...arguments),this.type="orderByValue"}_apply(e){Ol(e,"orderByValue");const n=yl(e._queryParams,rh);return kr(n),new Et(e._repo,e._path,n,!0)}}function WS(){return new HS}class $S extends jt{constructor(e,n){super(),this._value=e,this._key=n,this.type="equalTo"}_apply(e){if(_n("equalTo",this._value,e._path,!1),e._queryParams.hasStart())throw new Error("equalTo: Starting point was already set (by another call to startAt/startAfter or equalTo).");if(e._queryParams.hasEnd())throw new Error("equalTo: Ending point was already set (by another call to endAt/endBefore or equalTo).");return new uv(this._value,this._key)._apply(new cv(this._value,this._key)._apply(e))}}function qS(t,e){return po("equalTo","key",e),new $S(t,e)}function KS(t,...e){let n=ce(t);for(const s of e)n=s._apply(n);return n}y2(Vt);C2(Vt);/**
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
 */const GS="FIREBASE_DATABASE_EMULATOR_HOST",Md={};let dv=!1;function QS(t,e,n,s){const a=e.lastIndexOf(":"),l=e.substring(0,a),c=Jr(l);t.repoInfo_=new uy(e,c,t.repoInfo_.namespace,t.repoInfo_.webSocketOnly,t.repoInfo_.nodeAdmin,t.repoInfo_.persistenceKey,t.repoInfo_.includeNamespaceInQueryParams,!0,n),s&&(t.authTokenProvider_=s)}function Ph(t,e,n,s,a){let l=s||t.options.databaseURL;l===void 0&&(t.options.projectId||gn("Can't determine Firebase Database URL. Be sure to include  a Project ID when calling firebase.initializeApp()."),Qe("Using default host for project ",t.options.projectId),l=`${t.options.projectId}-default-rtdb.firebaseio.com`);let c=Od(l,a),f=c.repoInfo,p,g;typeof process<"u"&&_g&&(g=_g[GS]),g?(p=!0,l=`http://${g}?ns=${f.namespace}`,c=Od(l,a),f=c.repoInfo):p=!c.repoInfo.secure;const y=a&&p?new Mi(Mi.OWNER):new OE(t.name,t.options,e);Qy("Invalid Firebase Database URL",c),Z(c.path)||gn("Database URL must point to the root of a Firebase Database (not including a child path).");const v=XS(f,t,y,new xE(t,n));return new hv(v,t)}function YS(t,e){const n=Md[e];(!n||n[t.key]!==t)&&gn(`Database ${e}(${t.repoInfo_}) has already been deleted.`),ev(t),delete n[t.key]}function XS(t,e,n,s){let a=Md[e.name];a||(a={},Md[e.name]=a);let l=a[t.toURLString()];return l&&gn("Database initialized multiple times. Please make sure the format of the database URL matches with each database() call."),l=new Y2(t,dv,n,s),a[t.toURLString()]=l,l}function JS(t){dv=t}let hv=class{constructor(e,n){this._repoInternal=e,this.app=n,this.type="database",this._instanceStarted=!1}get _repo(){return this._instanceStarted||(X2(this._repoInternal,this.app.options.appId,this.app.options.databaseAuthVariableOverride),this._instanceStarted=!0),this._repoInternal}get _root(){return this._rootInternal||(this._rootInternal=new Vt(this._repo,ue())),this._rootInternal}_delete(){return this._rootInternal!==null&&(YS(this._repo,this.app.name),this._repoInternal=null,this._rootInternal=null),Promise.resolve()}_checkNotDeleted(e){this._rootInternal===null&&gn("Cannot call "+e+" on a deleted database.")}};function fv(){Ui.IS_TRANSPORT_INITIALIZED&&rt("Transport has already been initialized. Please call this function before calling ref or setting up a listener")}function ZS(){fv(),lr.forceDisallow()}function eI(){fv(),Ut.forceDisallow(),lr.forceAllow()}function tI(t=qd(),e){const n=$i(t,"database").getImmediate({identifier:e});if(!n._instanceStarted){const s=M_("database");s&&pv(n,...s)}return n}function pv(t,e,n,s={}){t=ce(t),t._checkNotDeleted("useEmulator");const a=`${e}:${n}`,l=t._repoInternal;if(t._instanceStarted){if(a===t._repoInternal.repoInfo_.host&&Ys(s,l.repoInfo_.emulatorOptions))return;gn("connectDatabaseEmulator() cannot initialize or alter the emulator configuration after the database instance has started.")}let c;if(l.repoInfo_.nodeAdmin)s.mockUserToken&&gn('mockUserToken is not supported by the Admin SDK. For client access with mock users, please use the "firebase" package instead of "firebase-admin".'),c=new Mi(Mi.OWNER);else if(s.mockUserToken){const f=typeof s.mockUserToken=="string"?s.mockUserToken:L_(s.mockUserToken,t.app.options.projectId);c=new Mi(f)}Jr(e)&&(D_(e),F_("Database",!0)),QS(l,a,s,c)}function nI(t){t=ce(t),t._checkNotDeleted("goOffline"),ev(t._repo)}function rI(t){t=ce(t),t._checkNotDeleted("goOnline"),oS(t._repo)}function iI(t,e){X_(t,e)}/**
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
 */function sI(t){Kd(ei),rn(new kt("database",(e,{instanceIdentifier:n})=>{const s=e.getProvider("app").getImmediate(),a=e.getProvider("auth-internal"),l=e.getProvider("app-check-internal");return Ph(s,a,l,n)},"PUBLIC").setMultipleInstances(!0)),wt(yg,vg,t),wt(yg,vg,"esm2017")}/**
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
 */const oI={".sv":"timestamp"};function aI(){return oI}function lI(t){return{".sv":{increment:t}}}/**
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
 */class mv{constructor(e,n){this.committed=e,this.snapshot=n}toJSON(){return{committed:this.committed,snapshot:this.snapshot.toJSON()}}}function uI(t,e,n){var s;if(t=ce(t),Zt("Reference.transaction",t._path),t.key===".length"||t.key===".keys")throw"Reference.transaction failed: "+t.key+" is a read-only object.";const a=(s=n==null?void 0:n.applyLocally)!==null&&s!==void 0?s:!0,l=new Pt,c=(p,g,y)=>{let v=null;p?l.reject(p):(v=new vr(y,new Vt(t._repo,t._path),ke),l.resolve(new mv(g,v)))},f=lv(t,()=>{});return aS(t._repo,t._path,e,c,f,a),l.promise}Bt.prototype.simpleListen=function(t,e){this.sendRequest("q",{p:t},e)};Bt.prototype.echo=function(t,e){this.sendRequest("echo",{d:t},e)};const cI=function(t){const e=Bt.prototype.put;return Bt.prototype.put=function(n,s,a,l){l!==void 0&&(l=t()),e.call(this,n,s,a,l)},function(){Bt.prototype.put=e}},dI=function(t){JS(t)};/**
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
 */function hI({app:t,url:e,version:n,customAuthImpl:s,customAppCheckImpl:a,nodeAdmin:l=!1}){Kd(n);const c=new j_("database-standalone"),f=new ud("auth-internal",c);let p;return a&&(p=new ud("app-check-internal",c),p.setComponent(new kt("app-check-internal",()=>a,"PRIVATE"))),f.setComponent(new kt("auth-internal",()=>s,"PRIVATE")),Ph(t,f,p,e,l)}sI();const KP=Object.freeze(Object.defineProperty({__proto__:null,DataSnapshot:vr,Database:hv,OnDisconnect:ov,QueryConstraint:jt,TransactionResult:mv,_QueryImpl:Et,_QueryParams:_l,_ReferenceImpl:Vt,_TEST_ACCESS_forceRestClient:dI,_TEST_ACCESS_hijackHash:cI,_initStandalone:hI,_repoManagerDatabaseFromApp:Ph,_setSDKVersion:Kd,_validatePathString:Rl,_validateWritablePath:Zt,child:qr,connectDatabaseEmulator:pv,enableLogging:iI,endAt:RS,endBefore:PS,equalTo:qS,forceLongPolling:eI,forceWebSockets:ZS,get:kS,getDatabase:tI,goOffline:nI,goOnline:rI,increment:lI,limitToFirst:bS,limitToLast:LS,off:TS,onChildAdded:ES,onChildChanged:CS,onChildMoved:SS,onChildRemoved:IS,onDisconnect:mS,onValue:lv,orderByChild:US,orderByKey:BS,orderByPriority:jS,orderByValue:WS,push:gS,query:KS,ref:av,refFromURL:pS,remove:_S,runTransaction:uI,serverTimestamp:aI,set:Nh,setPriority:yS,setWithPriority:vS,startAfter:OS,startAt:AS,update:wS},Symbol.toStringTag,{value:"Module"}));/**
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
 */const gv="firebasestorage.googleapis.com",_v="storageBucket",fI=120*1e3,pI=600*1e3;/**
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
 */class be extends vn{constructor(e,n,s=0){super(ed(e),`Firebase Storage: ${n} (${ed(e)})`),this.status_=s,this.customData={serverResponse:null},this._baseMessage=this.message,Object.setPrototypeOf(this,be.prototype)}get status(){return this.status_}set status(e){this.status_=e}_codeEquals(e){return ed(e)===this.code}get serverResponse(){return this.customData.serverResponse}set serverResponse(e){this.customData.serverResponse=e,this.customData.serverResponse?this.message=`${this._baseMessage}
${this.customData.serverResponse}`:this.message=this._baseMessage}}var Me;(function(t){t.UNKNOWN="unknown",t.OBJECT_NOT_FOUND="object-not-found",t.BUCKET_NOT_FOUND="bucket-not-found",t.PROJECT_NOT_FOUND="project-not-found",t.QUOTA_EXCEEDED="quota-exceeded",t.UNAUTHENTICATED="unauthenticated",t.UNAUTHORIZED="unauthorized",t.UNAUTHORIZED_APP="unauthorized-app",t.RETRY_LIMIT_EXCEEDED="retry-limit-exceeded",t.INVALID_CHECKSUM="invalid-checksum",t.CANCELED="canceled",t.INVALID_EVENT_NAME="invalid-event-name",t.INVALID_URL="invalid-url",t.INVALID_DEFAULT_BUCKET="invalid-default-bucket",t.NO_DEFAULT_BUCKET="no-default-bucket",t.CANNOT_SLICE_BLOB="cannot-slice-blob",t.SERVER_FILE_WRONG_SIZE="server-file-wrong-size",t.NO_DOWNLOAD_URL="no-download-url",t.INVALID_ARGUMENT="invalid-argument",t.INVALID_ARGUMENT_COUNT="invalid-argument-count",t.APP_DELETED="app-deleted",t.INVALID_ROOT_OPERATION="invalid-root-operation",t.INVALID_FORMAT="invalid-format",t.INTERNAL_ERROR="internal-error",t.UNSUPPORTED_ENVIRONMENT="unsupported-environment"})(Me||(Me={}));function ed(t){return"storage/"+t}function Ah(){const t="An unknown error occurred, please check the error payload for server response.";return new be(Me.UNKNOWN,t)}function mI(t){return new be(Me.OBJECT_NOT_FOUND,"Object '"+t+"' does not exist.")}function gI(t){return new be(Me.QUOTA_EXCEEDED,"Quota for bucket '"+t+"' exceeded, please view quota on https://firebase.google.com/pricing/.")}function _I(){const t="User is not authenticated, please authenticate using Firebase Authentication and try again.";return new be(Me.UNAUTHENTICATED,t)}function yI(){return new be(Me.UNAUTHORIZED_APP,"This app does not have permission to access Firebase Storage on this project.")}function vI(t){return new be(Me.UNAUTHORIZED,"User does not have permission to access '"+t+"'.")}function wI(){return new be(Me.RETRY_LIMIT_EXCEEDED,"Max retry time for operation exceeded, please try again.")}function kI(){return new be(Me.CANCELED,"User canceled the upload/download.")}function EI(t){return new be(Me.INVALID_URL,"Invalid URL '"+t+"'.")}function CI(t){return new be(Me.INVALID_DEFAULT_BUCKET,"Invalid default bucket '"+t+"'.")}function SI(){return new be(Me.NO_DEFAULT_BUCKET,"No default bucket found. Did you set the '"+_v+"' property when initializing the app?")}function II(){return new be(Me.CANNOT_SLICE_BLOB,"Cannot slice blob for upload. Please retry the upload.")}function TI(){return new be(Me.NO_DOWNLOAD_URL,"The given file does not have any download URLs.")}function RI(t){return new be(Me.UNSUPPORTED_ENVIRONMENT,`${t} is missing. Make sure to install the required polyfills. See https://firebase.google.com/docs/web/environments-js-sdk#polyfills for more information.`)}function bd(t){return new be(Me.INVALID_ARGUMENT,t)}function yv(){return new be(Me.APP_DELETED,"The Firebase app was deleted.")}function NI(t){return new be(Me.INVALID_ROOT_OPERATION,"The operation '"+t+"' cannot be performed on a root reference, create a non-root reference using child, such as .child('file.png').")}function Ks(t,e){return new be(Me.INVALID_FORMAT,"String does not match format '"+t+"': "+e)}function Vs(t){throw new be(Me.INTERNAL_ERROR,"Internal error: "+t)}/**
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
 */class ut{constructor(e,n){this.bucket=e,this.path_=n}get path(){return this.path_}get isRoot(){return this.path.length===0}fullServerUrl(){const e=encodeURIComponent;return"/b/"+e(this.bucket)+"/o/"+e(this.path)}bucketOnlyServerUrl(){return"/b/"+encodeURIComponent(this.bucket)+"/o"}static makeFromBucketSpec(e,n){let s;try{s=ut.makeFromUrl(e,n)}catch{return new ut(e,"")}if(s.path==="")return s;throw CI(e)}static makeFromUrl(e,n){let s=null;const a="([A-Za-z0-9.\\-_]+)";function l(ee){ee.path.charAt(ee.path.length-1)==="/"&&(ee.path_=ee.path_.slice(0,-1))}const c="(/(.*))?$",f=new RegExp("^gs://"+a+c,"i"),p={bucket:1,path:3};function g(ee){ee.path_=decodeURIComponent(ee.path)}const y="v[A-Za-z0-9_]+",v=n.replace(/[.]/g,"\\."),w="(/([^?#]*).*)?$",N=new RegExp(`^https?://${v}/${y}/b/${a}/o${w}`,"i"),D={bucket:1,path:3},U=n===gv?"(?:storage.googleapis.com|storage.cloud.google.com)":n,z="([^?#]*)",fe=new RegExp(`^https?://${U}/${a}/${z}`,"i"),ie=[{regex:f,indices:p,postModify:l},{regex:N,indices:D,postModify:g},{regex:fe,indices:{bucket:1,path:2},postModify:g}];for(let ee=0;ee<ie.length;ee++){const Ue=ie[ee],Re=Ue.regex.exec(e);if(Re){const ze=Re[Ue.indices.bucket];let He=Re[Ue.indices.path];He||(He=""),s=new ut(ze,He),Ue.postModify(s);break}}if(s==null)throw EI(e);return s}}class PI{constructor(e){this.promise_=Promise.reject(e)}getPromise(){return this.promise_}cancel(e=!1){}}/**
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
 */function AI(t,e,n){let s=1,a=null,l=null,c=!1,f=0;function p(){return f===2}let g=!1;function y(...z){g||(g=!0,e.apply(null,z))}function v(z){a=setTimeout(()=>{a=null,t(N,p())},z)}function w(){l&&clearTimeout(l)}function N(z,...fe){if(g){w();return}if(z){w(),y.call(null,z,...fe);return}if(p()||c){w(),y.call(null,z,...fe);return}s<64&&(s*=2);let ie;f===1?(f=2,ie=0):ie=(s+Math.random())*1e3,v(ie)}let D=!1;function U(z){D||(D=!0,w(),!g&&(a!==null?(z||(f=2),clearTimeout(a),v(0)):z||(f=1)))}return v(0),l=setTimeout(()=>{c=!0,U(!0)},n),U}function xI(t){t(!1)}/**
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
 */function OI(t){return t!==void 0}function MI(t){return typeof t=="object"&&!Array.isArray(t)}function xh(t){return typeof t=="string"||t instanceof String}function Xg(t){return Oh()&&t instanceof Blob}function Oh(){return typeof Blob<"u"}function Dd(t,e,n,s){if(s<e)throw bd(`Invalid value for '${t}'. Expected ${e} or greater.`);if(s>n)throw bd(`Invalid value for '${t}'. Expected ${n} or less.`)}/**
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
 */function yo(t,e,n){let s=e;return n==null&&(s=`https://${e}`),`${n}://${s}/v0${t}`}function vv(t){const e=encodeURIComponent;let n="?";for(const s in t)if(t.hasOwnProperty(s)){const a=e(s)+"="+e(t[s]);n=n+a+"&"}return n=n.slice(0,-1),n}var Vr;(function(t){t[t.NO_ERROR=0]="NO_ERROR",t[t.NETWORK_ERROR=1]="NETWORK_ERROR",t[t.ABORT=2]="ABORT"})(Vr||(Vr={}));/**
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
 */function bI(t,e){const n=t>=500&&t<600,a=[408,429].indexOf(t)!==-1,l=e.indexOf(t)!==-1;return n||a||l}/**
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
 */class DI{constructor(e,n,s,a,l,c,f,p,g,y,v,w=!0,N=!1){this.url_=e,this.method_=n,this.headers_=s,this.body_=a,this.successCodes_=l,this.additionalRetryCodes_=c,this.callback_=f,this.errorCallback_=p,this.timeout_=g,this.progressCallback_=y,this.connectionFactory_=v,this.retry=w,this.isUsingEmulator=N,this.pendingConnection_=null,this.backoffId_=null,this.canceled_=!1,this.appDelete_=!1,this.promise_=new Promise((D,U)=>{this.resolve_=D,this.reject_=U,this.start_()})}start_(){const e=(s,a)=>{if(a){s(!1,new La(!1,null,!0));return}const l=this.connectionFactory_();this.pendingConnection_=l;const c=f=>{const p=f.loaded,g=f.lengthComputable?f.total:-1;this.progressCallback_!==null&&this.progressCallback_(p,g)};this.progressCallback_!==null&&l.addUploadProgressListener(c),l.send(this.url_,this.method_,this.isUsingEmulator,this.body_,this.headers_).then(()=>{this.progressCallback_!==null&&l.removeUploadProgressListener(c),this.pendingConnection_=null;const f=l.getErrorCode()===Vr.NO_ERROR,p=l.getStatus();if(!f||bI(p,this.additionalRetryCodes_)&&this.retry){const y=l.getErrorCode()===Vr.ABORT;s(!1,new La(!1,null,y));return}const g=this.successCodes_.indexOf(p)!==-1;s(!0,new La(g,l))})},n=(s,a)=>{const l=this.resolve_,c=this.reject_,f=a.connection;if(a.wasSuccessCode)try{const p=this.callback_(f,f.getResponse());OI(p)?l(p):l()}catch(p){c(p)}else if(f!==null){const p=Ah();p.serverResponse=f.getErrorText(),this.errorCallback_?c(this.errorCallback_(f,p)):c(p)}else if(a.canceled){const p=this.appDelete_?yv():kI();c(p)}else{const p=wI();c(p)}};this.canceled_?n(!1,new La(!1,null,!0)):this.backoffId_=AI(e,n,this.timeout_)}getPromise(){return this.promise_}cancel(e){this.canceled_=!0,this.appDelete_=e||!1,this.backoffId_!==null&&xI(this.backoffId_),this.pendingConnection_!==null&&this.pendingConnection_.abort()}}class La{constructor(e,n,s){this.wasSuccessCode=e,this.connection=n,this.canceled=!!s}}function LI(t,e){e!==null&&e.length>0&&(t.Authorization="Firebase "+e)}function FI(t,e){t["X-Firebase-Storage-Version"]="webjs/"+(e??"AppManager")}function UI(t,e){e&&(t["X-Firebase-GMPID"]=e)}function zI(t,e){e!==null&&(t["X-Firebase-AppCheck"]=e)}function BI(t,e,n,s,a,l,c=!0,f=!1){const p=vv(t.urlParams),g=t.url+p,y=Object.assign({},t.headers);return UI(y,e),LI(y,n),FI(y,l),zI(y,s),new DI(g,t.method,y,t.body,t.successCodes,t.additionalRetryCodes,t.handler,t.errorHandler,t.timeout,t.progressCallback,a,c,f)}/**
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
 */function VI(){return typeof BlobBuilder<"u"?BlobBuilder:typeof WebKitBlobBuilder<"u"?WebKitBlobBuilder:void 0}function jI(...t){const e=VI();if(e!==void 0){const n=new e;for(let s=0;s<t.length;s++)n.append(t[s]);return n.getBlob()}else{if(Oh())return new Blob(t);throw new be(Me.UNSUPPORTED_ENVIRONMENT,"This browser doesn't seem to support creating Blobs")}}function HI(t,e,n){return t.webkitSlice?t.webkitSlice(e,n):t.mozSlice?t.mozSlice(e,n):t.slice?t.slice(e,n):null}/**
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
 */function WI(t){if(typeof atob>"u")throw RI("base-64");return atob(t)}/**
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
 */const fn={RAW:"raw",BASE64:"base64",BASE64URL:"base64url",DATA_URL:"data_url"};class td{constructor(e,n){this.data=e,this.contentType=n||null}}function $I(t,e){switch(t){case fn.RAW:return new td(wv(e));case fn.BASE64:case fn.BASE64URL:return new td(kv(t,e));case fn.DATA_URL:return new td(KI(e),GI(e))}throw Ah()}function wv(t){const e=[];for(let n=0;n<t.length;n++){let s=t.charCodeAt(n);if(s<=127)e.push(s);else if(s<=2047)e.push(192|s>>6,128|s&63);else if((s&64512)===55296)if(!(n<t.length-1&&(t.charCodeAt(n+1)&64512)===56320))e.push(239,191,189);else{const l=s,c=t.charCodeAt(++n);s=65536|(l&1023)<<10|c&1023,e.push(240|s>>18,128|s>>12&63,128|s>>6&63,128|s&63)}else(s&64512)===56320?e.push(239,191,189):e.push(224|s>>12,128|s>>6&63,128|s&63)}return new Uint8Array(e)}function qI(t){let e;try{e=decodeURIComponent(t)}catch{throw Ks(fn.DATA_URL,"Malformed data URL.")}return wv(e)}function kv(t,e){switch(t){case fn.BASE64:{const a=e.indexOf("-")!==-1,l=e.indexOf("_")!==-1;if(a||l)throw Ks(t,"Invalid character '"+(a?"-":"_")+"' found: is it base64url encoded?");break}case fn.BASE64URL:{const a=e.indexOf("+")!==-1,l=e.indexOf("/")!==-1;if(a||l)throw Ks(t,"Invalid character '"+(a?"+":"/")+"' found: is it base64 encoded?");e=e.replace(/-/g,"+").replace(/_/g,"/");break}}let n;try{n=WI(e)}catch(a){throw a.message.includes("polyfill")?a:Ks(t,"Invalid character found")}const s=new Uint8Array(n.length);for(let a=0;a<n.length;a++)s[a]=n.charCodeAt(a);return s}class Ev{constructor(e){this.base64=!1,this.contentType=null;const n=e.match(/^data:([^,]+)?,/);if(n===null)throw Ks(fn.DATA_URL,"Must be formatted 'data:[<mediatype>][;base64],<data>");const s=n[1]||null;s!=null&&(this.base64=QI(s,";base64"),this.contentType=this.base64?s.substring(0,s.length-7):s),this.rest=e.substring(e.indexOf(",")+1)}}function KI(t){const e=new Ev(t);return e.base64?kv(fn.BASE64,e.rest):qI(e.rest)}function GI(t){return new Ev(t).contentType}function QI(t,e){return t.length>=e.length?t.substring(t.length-e.length)===e:!1}/**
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
 */class rr{constructor(e,n){let s=0,a="";Xg(e)?(this.data_=e,s=e.size,a=e.type):e instanceof ArrayBuffer?(n?this.data_=new Uint8Array(e):(this.data_=new Uint8Array(e.byteLength),this.data_.set(new Uint8Array(e))),s=this.data_.length):e instanceof Uint8Array&&(n?this.data_=e:(this.data_=new Uint8Array(e.length),this.data_.set(e)),s=e.length),this.size_=s,this.type_=a}size(){return this.size_}type(){return this.type_}slice(e,n){if(Xg(this.data_)){const s=this.data_,a=HI(s,e,n);return a===null?null:new rr(a)}else{const s=new Uint8Array(this.data_.buffer,e,n-e);return new rr(s,!0)}}static getBlob(...e){if(Oh()){const n=e.map(s=>s instanceof rr?s.data_:s);return new rr(jI.apply(null,n))}else{const n=e.map(c=>xh(c)?$I(fn.RAW,c).data:c.data_);let s=0;n.forEach(c=>{s+=c.byteLength});const a=new Uint8Array(s);let l=0;return n.forEach(c=>{for(let f=0;f<c.length;f++)a[l++]=c[f]}),new rr(a,!0)}}uploadData(){return this.data_}}/**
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
 */function Mh(t){let e;try{e=JSON.parse(t)}catch{return null}return MI(e)?e:null}/**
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
 */function YI(t){if(t.length===0)return null;const e=t.lastIndexOf("/");return e===-1?"":t.slice(0,e)}function XI(t,e){const n=e.split("/").filter(s=>s.length>0).join("/");return t.length===0?n:t+"/"+n}function Cv(t){const e=t.lastIndexOf("/",t.length-2);return e===-1?t:t.slice(e+1)}/**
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
 */function JI(t,e){return e}class at{constructor(e,n,s,a){this.server=e,this.local=n||e,this.writable=!!s,this.xform=a||JI}}let Fa=null;function ZI(t){return!xh(t)||t.length<2?t:Cv(t)}function Sv(){if(Fa)return Fa;const t=[];t.push(new at("bucket")),t.push(new at("generation")),t.push(new at("metageneration")),t.push(new at("name","fullPath",!0));function e(l,c){return ZI(c)}const n=new at("name");n.xform=e,t.push(n);function s(l,c){return c!==void 0?Number(c):c}const a=new at("size");return a.xform=s,t.push(a),t.push(new at("timeCreated")),t.push(new at("updated")),t.push(new at("md5Hash",null,!0)),t.push(new at("cacheControl",null,!0)),t.push(new at("contentDisposition",null,!0)),t.push(new at("contentEncoding",null,!0)),t.push(new at("contentLanguage",null,!0)),t.push(new at("contentType",null,!0)),t.push(new at("metadata","customMetadata",!0)),Fa=t,Fa}function eT(t,e){function n(){const s=t.bucket,a=t.fullPath,l=new ut(s,a);return e._makeStorageReference(l)}Object.defineProperty(t,"ref",{get:n})}function tT(t,e,n){const s={};s.type="file";const a=n.length;for(let l=0;l<a;l++){const c=n[l];s[c.local]=c.xform(s,e[c.server])}return eT(s,t),s}function Iv(t,e,n){const s=Mh(e);return s===null?null:tT(t,s,n)}function nT(t,e,n,s){const a=Mh(e);if(a===null||!xh(a.downloadTokens))return null;const l=a.downloadTokens;if(l.length===0)return null;const c=encodeURIComponent;return l.split(",").map(g=>{const y=t.bucket,v=t.fullPath,w="/b/"+c(y)+"/o/"+c(v),N=yo(w,n,s),D=vv({alt:"media",token:g});return N+D})[0]}function rT(t,e){const n={},s=e.length;for(let a=0;a<s;a++){const l=e[a];l.writable&&(n[l.server]=t[l.local])}return JSON.stringify(n)}/**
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
 */const Jg="prefixes",Zg="items";function iT(t,e,n){const s={prefixes:[],items:[],nextPageToken:n.nextPageToken};if(n[Jg])for(const a of n[Jg]){const l=a.replace(/\/$/,""),c=t._makeStorageReference(new ut(e,l));s.prefixes.push(c)}if(n[Zg])for(const a of n[Zg]){const l=t._makeStorageReference(new ut(e,a.name));s.items.push(l)}return s}function sT(t,e,n){const s=Mh(n);return s===null?null:iT(t,e,s)}class Dl{constructor(e,n,s,a){this.url=e,this.method=n,this.handler=s,this.timeout=a,this.urlParams={},this.headers={},this.body=null,this.errorHandler=null,this.progressCallback=null,this.successCodes=[200],this.additionalRetryCodes=[]}}/**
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
 */function bh(t){if(!t)throw Ah()}function oT(t,e){function n(s,a){const l=Iv(t,a,e);return bh(l!==null),l}return n}function aT(t,e){function n(s,a){const l=sT(t,e,a);return bh(l!==null),l}return n}function lT(t,e){function n(s,a){const l=Iv(t,a,e);return bh(l!==null),nT(l,a,t.host,t._protocol)}return n}function Dh(t){function e(n,s){let a;return n.getStatus()===401?n.getErrorText().includes("Firebase App Check token is invalid")?a=yI():a=_I():n.getStatus()===402?a=gI(t.bucket):n.getStatus()===403?a=vI(t.path):a=s,a.status=n.getStatus(),a.serverResponse=s.serverResponse,a}return e}function Tv(t){const e=Dh(t);function n(s,a){let l=e(s,a);return s.getStatus()===404&&(l=mI(t.path)),l.serverResponse=a.serverResponse,l}return n}function uT(t,e,n,s,a){const l={};e.isRoot?l.prefix="":l.prefix=e.path+"/",n.length>0&&(l.delimiter=n),s&&(l.pageToken=s),a&&(l.maxResults=a);const c=e.bucketOnlyServerUrl(),f=yo(c,t.host,t._protocol),p="GET",g=t.maxOperationRetryTime,y=new Dl(f,p,aT(t,e.bucket),g);return y.urlParams=l,y.errorHandler=Dh(e),y}function cT(t,e,n){const s=e.fullServerUrl(),a=yo(s,t.host,t._protocol),l="GET",c=t.maxOperationRetryTime,f=new Dl(a,l,lT(t,n),c);return f.errorHandler=Tv(e),f}function dT(t,e){const n=e.fullServerUrl(),s=yo(n,t.host,t._protocol),a="DELETE",l=t.maxOperationRetryTime;function c(p,g){}const f=new Dl(s,a,c,l);return f.successCodes=[200,204],f.errorHandler=Tv(e),f}function hT(t,e){return t&&t.contentType||e&&e.type()||"application/octet-stream"}function fT(t,e,n){const s=Object.assign({},n);return s.fullPath=t.path,s.size=e.size(),s.contentType||(s.contentType=hT(null,e)),s}function pT(t,e,n,s,a){const l=e.bucketOnlyServerUrl(),c={"X-Goog-Upload-Protocol":"multipart"};function f(){let ie="";for(let ee=0;ee<2;ee++)ie=ie+Math.random().toString().slice(2);return ie}const p=f();c["Content-Type"]="multipart/related; boundary="+p;const g=fT(e,s,a),y=rT(g,n),v="--"+p+`\r
Content-Type: application/json; charset=utf-8\r
\r
`+y+`\r
--`+p+`\r
Content-Type: `+g.contentType+`\r
\r
`,w=`\r
--`+p+"--",N=rr.getBlob(v,s,w);if(N===null)throw II();const D={name:g.fullPath},U=yo(l,t.host,t._protocol),z="POST",fe=t.maxUploadRetryTime,de=new Dl(U,z,oT(t,n),fe);return de.urlParams=D,de.headers=c,de.body=N.uploadData(),de.errorHandler=Dh(e),de}class mT{constructor(){this.sent_=!1,this.xhr_=new XMLHttpRequest,this.initXhr(),this.errorCode_=Vr.NO_ERROR,this.sendPromise_=new Promise(e=>{this.xhr_.addEventListener("abort",()=>{this.errorCode_=Vr.ABORT,e()}),this.xhr_.addEventListener("error",()=>{this.errorCode_=Vr.NETWORK_ERROR,e()}),this.xhr_.addEventListener("load",()=>{e()})})}send(e,n,s,a,l){if(this.sent_)throw Vs("cannot .send() more than once");if(Jr(e)&&s&&(this.xhr_.withCredentials=!0),this.sent_=!0,this.xhr_.open(n,e,!0),l!==void 0)for(const c in l)l.hasOwnProperty(c)&&this.xhr_.setRequestHeader(c,l[c].toString());return a!==void 0?this.xhr_.send(a):this.xhr_.send(),this.sendPromise_}getErrorCode(){if(!this.sent_)throw Vs("cannot .getErrorCode() before sending");return this.errorCode_}getStatus(){if(!this.sent_)throw Vs("cannot .getStatus() before sending");try{return this.xhr_.status}catch{return-1}}getResponse(){if(!this.sent_)throw Vs("cannot .getResponse() before sending");return this.xhr_.response}getErrorText(){if(!this.sent_)throw Vs("cannot .getErrorText() before sending");return this.xhr_.statusText}abort(){this.xhr_.abort()}getResponseHeader(e){return this.xhr_.getResponseHeader(e)}addUploadProgressListener(e){this.xhr_.upload!=null&&this.xhr_.upload.addEventListener("progress",e)}removeUploadProgressListener(e){this.xhr_.upload!=null&&this.xhr_.upload.removeEventListener("progress",e)}}class gT extends mT{initXhr(){this.xhr_.responseType="text"}}function Ll(){return new gT}/**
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
 */class Kr{constructor(e,n){this._service=e,n instanceof ut?this._location=n:this._location=ut.makeFromUrl(n,e.host)}toString(){return"gs://"+this._location.bucket+"/"+this._location.path}_newRef(e,n){return new Kr(e,n)}get root(){const e=new ut(this._location.bucket,"");return this._newRef(this._service,e)}get bucket(){return this._location.bucket}get fullPath(){return this._location.path}get name(){return Cv(this._location.path)}get storage(){return this._service}get parent(){const e=YI(this._location.path);if(e===null)return null;const n=new ut(this._location.bucket,e);return new Kr(this._service,n)}_throwIfRoot(e){if(this._location.path==="")throw NI(e)}}function _T(t,e,n){t._throwIfRoot("uploadBytes");const s=pT(t.storage,t._location,Sv(),new rr(e,!0),n);return t.storage.makeRequestWithTokens(s,Ll).then(a=>({metadata:a,ref:t}))}function yT(t){const e={prefixes:[],items:[]};return Rv(t,e).then(()=>e)}async function Rv(t,e,n){const a=await vT(t,{pageToken:n});e.prefixes.push(...a.prefixes),e.items.push(...a.items),a.nextPageToken!=null&&await Rv(t,e,a.nextPageToken)}function vT(t,e){e!=null&&typeof e.maxResults=="number"&&Dd("options.maxResults",1,1e3,e.maxResults);const n=e||{},s=uT(t.storage,t._location,"/",n.pageToken,n.maxResults);return t.storage.makeRequestWithTokens(s,Ll)}function wT(t){t._throwIfRoot("getDownloadURL");const e=cT(t.storage,t._location,Sv());return t.storage.makeRequestWithTokens(e,Ll).then(n=>{if(n===null)throw TI();return n})}function kT(t){t._throwIfRoot("deleteObject");const e=dT(t.storage,t._location);return t.storage.makeRequestWithTokens(e,Ll)}function ET(t,e){const n=XI(t._location.path,e),s=new ut(t._location.bucket,n);return new Kr(t.storage,s)}/**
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
 */function CT(t){return/^[A-Za-z]+:\/\//.test(t)}function ST(t,e){return new Kr(t,e)}function Nv(t,e){if(t instanceof Lh){const n=t;if(n._bucket==null)throw SI();const s=new Kr(n,n._bucket);return e!=null?Nv(s,e):s}else return e!==void 0?ET(t,e):t}function IT(t,e){if(e&&CT(e)){if(t instanceof Lh)return ST(t,e);throw bd("To use ref(service, url), the first argument must be a Storage instance.")}else return Nv(t,e)}function e_(t,e){const n=e==null?void 0:e[_v];return n==null?null:ut.makeFromBucketSpec(n,t)}function TT(t,e,n,s={}){t.host=`${e}:${n}`;const a=Jr(e);a&&(D_(`https://${t.host}/b`),F_("Storage",!0)),t._isUsingEmulator=!0,t._protocol=a?"https":"http";const{mockUserToken:l}=s;l&&(t._overrideAuthToken=typeof l=="string"?l:L_(l,t.app.options.projectId))}class Lh{constructor(e,n,s,a,l,c=!1){this.app=e,this._authProvider=n,this._appCheckProvider=s,this._url=a,this._firebaseVersion=l,this._isUsingEmulator=c,this._bucket=null,this._host=gv,this._protocol="https",this._appId=null,this._deleted=!1,this._maxOperationRetryTime=fI,this._maxUploadRetryTime=pI,this._requests=new Set,a!=null?this._bucket=ut.makeFromBucketSpec(a,this._host):this._bucket=e_(this._host,this.app.options)}get host(){return this._host}set host(e){this._host=e,this._url!=null?this._bucket=ut.makeFromBucketSpec(this._url,e):this._bucket=e_(e,this.app.options)}get maxUploadRetryTime(){return this._maxUploadRetryTime}set maxUploadRetryTime(e){Dd("time",0,Number.POSITIVE_INFINITY,e),this._maxUploadRetryTime=e}get maxOperationRetryTime(){return this._maxOperationRetryTime}set maxOperationRetryTime(e){Dd("time",0,Number.POSITIVE_INFINITY,e),this._maxOperationRetryTime=e}async _getAuthToken(){if(this._overrideAuthToken)return this._overrideAuthToken;const e=this._authProvider.getImmediate({optional:!0});if(e){const n=await e.getToken();if(n!==null)return n.accessToken}return null}async _getAppCheckToken(){if(yt(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=this._appCheckProvider.getImmediate({optional:!0});return e?(await e.getToken()).token:null}_delete(){return this._deleted||(this._deleted=!0,this._requests.forEach(e=>e.cancel()),this._requests.clear()),Promise.resolve()}_makeStorageReference(e){return new Kr(this,e)}_makeRequest(e,n,s,a,l=!0){if(this._deleted)return new PI(yv());{const c=BI(e,this._appId,s,a,n,this._firebaseVersion,l,this._isUsingEmulator);return this._requests.add(c),c.getPromise().then(()=>this._requests.delete(c),()=>this._requests.delete(c)),c}}async makeRequestWithTokens(e,n){const[s,a]=await Promise.all([this._getAuthToken(),this._getAppCheckToken()]);return this._makeRequest(e,n,s,a).getPromise()}}const t_="@firebase/storage",n_="0.13.14";/**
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
 */const Pv="storage";function GP(t,e,n){return t=ce(t),_T(t,e,n)}function QP(t){return t=ce(t),yT(t)}function YP(t){return t=ce(t),wT(t)}function XP(t){return t=ce(t),kT(t)}function JP(t,e){return t=ce(t),IT(t,e)}function ZP(t=qd(),e){t=ce(t);const s=$i(t,Pv).getImmediate({identifier:e}),a=M_("storage");return a&&RT(s,...a),s}function RT(t,e,n,s={}){TT(t,e,n,s)}function NT(t,{instanceIdentifier:e}){const n=t.getProvider("app").getImmediate(),s=t.getProvider("auth-internal"),a=t.getProvider("app-check-internal");return new Lh(n,s,a,e,ei)}function PT(){rn(new kt(Pv,NT,"PUBLIC").setMultipleInstances(!0)),wt(t_,n_,""),wt(t_,n_,"esm2017")}PT();/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AT=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Av=(...t)=>t.filter((e,n,s)=>!!e&&e.trim()!==""&&s.indexOf(e)===n).join(" ").trim();/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var xT={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OT=xi.forwardRef(({color:t="currentColor",size:e=24,strokeWidth:n=2,absoluteStrokeWidth:s,className:a="",children:l,iconNode:c,...f},p)=>xi.createElement("svg",{ref:p,...xT,width:e,height:e,stroke:t,strokeWidth:s?Number(n)*24/Number(e):n,className:Av("lucide",a),...f},[...c.map(([g,y])=>xi.createElement(g,y)),...Array.isArray(l)?l:[l]]));/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R=(t,e)=>{const n=xi.forwardRef(({className:s,...a},l)=>xi.createElement(OT,{ref:l,iconNode:e,className:Av(`lucide-${AT(t)}`,s),...a}));return n.displayName=`${t}`,n};/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eA=R("Activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tA=R("Anchor",[["path",{d:"M12 22V8",key:"qkxhtm"}],["path",{d:"M5 12H2a10 10 0 0 0 20 0h-3",key:"1hv3nh"}],["circle",{cx:"12",cy:"5",r:"3",key:"rqqgnr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nA=R("ArrowDown",[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rA=R("ArrowUp",[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iA=R("BellOff",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742",key:"178tsu"}],["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05",key:"1hqiys"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sA=R("Bell",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oA=R("BookOpen",[["path",{d:"M12 7v14",key:"1akyts"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",key:"ruj8y"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aA=R("Bot",[["path",{d:"M12 8V4H8",key:"hb8ula"}],["rect",{width:"16",height:"12",x:"4",y:"8",rx:"2",key:"enze0r"}],["path",{d:"M2 14h2",key:"vft8re"}],["path",{d:"M20 14h2",key:"4cs60a"}],["path",{d:"M15 13v2",key:"1xurst"}],["path",{d:"M9 13v2",key:"rq6x2g"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lA=R("Box",[["path",{d:"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",key:"hh9hay"}],["path",{d:"m3.3 7 8.7 5 8.7-5",key:"g66t2b"}],["path",{d:"M12 22V12",key:"d0xqtd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uA=R("CalendarClock",[["path",{d:"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5",key:"1osxxc"}],["path",{d:"M16 2v4",key:"4m81vk"}],["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M3 10h5",key:"r794hk"}],["path",{d:"M17.5 17.5 16 16.3V14",key:"akvzfd"}],["circle",{cx:"16",cy:"16",r:"6",key:"qoo3c4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cA=R("CalendarDays",[["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M16 2v4",key:"4m81vk"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2",key:"1hopcy"}],["path",{d:"M3 10h18",key:"8toen8"}],["path",{d:"M8 14h.01",key:"6423bh"}],["path",{d:"M12 14h.01",key:"1etili"}],["path",{d:"M16 14h.01",key:"1gbofw"}],["path",{d:"M8 18h.01",key:"lrp35t"}],["path",{d:"M12 18h.01",key:"mhygvu"}],["path",{d:"M16 18h.01",key:"kzsmim"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dA=R("Camera",[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",key:"1tc9qg"}],["circle",{cx:"12",cy:"13",r:"3",key:"1vg3eu"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hA=R("ChartColumn",[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16",key:"c24i48"}],["path",{d:"M18 17V9",key:"2bz60n"}],["path",{d:"M13 17V5",key:"1frdt8"}],["path",{d:"M8 17v-3",key:"17ska0"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fA=R("Check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pA=R("ChevronDown",[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mA=R("ChevronLeft",[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gA=R("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _A=R("ChevronUp",[["path",{d:"m18 15-6-6-6 6",key:"153udz"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yA=R("CircleAlert",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vA=R("CircleCheckBig",[["path",{d:"M21.801 10A10 10 0 1 1 17 3.335",key:"yps3ct"}],["path",{d:"m9 11 3 3L22 4",key:"1pflzl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wA=R("CircleCheck",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kA=R("CircleHelp",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3",key:"1u773s"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EA=R("ClipboardPaste",[["path",{d:"M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z",key:"1pp7kr"}],["path",{d:"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10",key:"2ik1ml"}],["path",{d:"m17 10 4 4-4 4",key:"vp2hj1"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CA=R("Clock3",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16.5 12",key:"1aq6pp"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SA=R("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IA=R("CloudOff",[["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193",key:"yfwify"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07",key:"jlfiyv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TA=R("Construction",[["rect",{x:"2",y:"6",width:"20",height:"8",rx:"1",key:"1estib"}],["path",{d:"M17 14v7",key:"7m2elx"}],["path",{d:"M7 14v7",key:"1cm7wv"}],["path",{d:"M17 3v3",key:"1v4jwn"}],["path",{d:"M7 3v3",key:"7o6guu"}],["path",{d:"M10 14 2.3 6.3",key:"1023jk"}],["path",{d:"m14 6 7.7 7.7",key:"1s8pl2"}],["path",{d:"m8 6 8 8",key:"hl96qh"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RA=R("Copy",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NA=R("Database",[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3",key:"msslwz"}],["path",{d:"M3 5V19A9 3 0 0 0 21 19V5",key:"1wlel7"}],["path",{d:"M3 12A9 3 0 0 0 21 12",key:"mv7ke4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PA=R("Dices",[["rect",{width:"12",height:"12",x:"2",y:"10",rx:"2",ry:"2",key:"6agr2n"}],["path",{d:"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6",key:"1o487t"}],["path",{d:"M6 18h.01",key:"uhywen"}],["path",{d:"M10 14h.01",key:"ssrbsk"}],["path",{d:"M15 6h.01",key:"cblpky"}],["path",{d:"M18 9h.01",key:"2061c0"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AA=R("DoorOpen",[["path",{d:"M13 4h3a2 2 0 0 1 2 2v14",key:"hrm0s9"}],["path",{d:"M2 20h3",key:"1gaodv"}],["path",{d:"M13 20h9",key:"s90cdi"}],["path",{d:"M10 12v.01",key:"vx6srw"}],["path",{d:"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z",key:"199qr4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xA=R("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OA=R("EllipsisVertical",[["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["circle",{cx:"12",cy:"5",r:"1",key:"gxeob9"}],["circle",{cx:"12",cy:"19",r:"1",key:"lyex9k"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MA=R("ExternalLink",[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bA=R("EyeOff",[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",key:"ct8e1f"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242",key:"151rxh"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",key:"13bj9a"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DA=R("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LA=R("FileDown",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M12 18v-6",key:"17g6i2"}],["path",{d:"m9 15 3 3 3-3",key:"1npd3o"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FA=R("FileSpreadsheet",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M8 13h2",key:"yr2amv"}],["path",{d:"M14 13h2",key:"un5t4a"}],["path",{d:"M8 17h2",key:"2yhykz"}],["path",{d:"M14 17h2",key:"10kma7"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UA=R("FileText",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zA=R("FileWarning",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BA=R("FlaskConical",[["path",{d:"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2",key:"18mbvz"}],["path",{d:"M6.453 15h11.094",key:"3shlmq"}],["path",{d:"M8.5 2h7",key:"csnxdl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VA=R("FolderOpen",[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",key:"usdka0"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jA=R("Hand",[["path",{d:"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2",key:"1fvzgz"}],["path",{d:"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2",key:"1kc0my"}],["path",{d:"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8",key:"10h0bg"}],["path",{d:"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",key:"1s1gnw"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HA=R("Hash",[["line",{x1:"4",x2:"20",y1:"9",y2:"9",key:"4lhtct"}],["line",{x1:"4",x2:"20",y1:"15",y2:"15",key:"vyu0kd"}],["line",{x1:"10",x2:"8",y1:"3",y2:"21",key:"1ggp8o"}],["line",{x1:"16",x2:"14",y1:"3",y2:"21",key:"weycgp"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WA=R("History",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $A=R("Hourglass",[["path",{d:"M5 22h14",key:"ehvnwv"}],["path",{d:"M5 2h14",key:"pdyrp9"}],["path",{d:"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22",key:"1d314k"}],["path",{d:"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2",key:"1vvvr6"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qA=R("House",[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",key:"5wwlr5"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",key:"1d0kgt"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KA=R("Image",[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2",key:"1m3agn"}],["circle",{cx:"9",cy:"9",r:"2",key:"af1f0g"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",key:"1xmnt7"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GA=R("Info",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 16v-4",key:"1dtifu"}],["path",{d:"M12 8h.01",key:"e9boi3"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QA=R("Key",[["path",{d:"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4",key:"g0fldk"}],["path",{d:"m21 2-9.6 9.6",key:"1j0ho8"}],["circle",{cx:"7.5",cy:"15.5",r:"5.5",key:"yqb3hr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YA=R("Languages",[["path",{d:"m5 8 6 6",key:"1wu5hv"}],["path",{d:"m4 14 6-6 2-3",key:"1k1g8d"}],["path",{d:"M2 5h12",key:"or177f"}],["path",{d:"M7 2h1",key:"1t2jsx"}],["path",{d:"m22 22-5-10-5 10",key:"don7ne"}],["path",{d:"M14 18h6",key:"1m8k6r"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XA=R("Layers",[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JA=R("LayoutGrid",[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1",key:"1g98yp"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1",key:"6d4xhi"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1",key:"nxv5o0"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1",key:"1bb6yr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZA=R("Library",[["path",{d:"m16 6 4 14",key:"ji33uf"}],["path",{d:"M12 6v14",key:"1n7gus"}],["path",{d:"M8 8v12",key:"1gg7y9"}],["path",{d:"M4 4v16",key:"6qkkli"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ex=R("Link2",[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2",key:"8i5ue5"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2",key:"1b9ql8"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12",key:"1jonct"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tx=R("LoaderCircle",[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nx=R("Loader",[["path",{d:"M12 2v4",key:"3427ic"}],["path",{d:"m16.2 7.8 2.9-2.9",key:"r700ao"}],["path",{d:"M18 12h4",key:"wj9ykh"}],["path",{d:"m16.2 16.2 2.9 2.9",key:"1bxg5t"}],["path",{d:"M12 18v4",key:"jadmvz"}],["path",{d:"m4.9 19.1 2.9-2.9",key:"bwix9q"}],["path",{d:"M2 12h4",key:"j09sii"}],["path",{d:"m4.9 4.9 2.9 2.9",key:"giyufr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rx=R("LocateFixed",[["line",{x1:"2",x2:"5",y1:"12",y2:"12",key:"bvdh0s"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12",key:"1tbv5k"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5",key:"11lu5j"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22",key:"x3vr5v"}],["circle",{cx:"12",cy:"12",r:"7",key:"fim9np"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ix=R("LockOpen",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 9.9-1",key:"1mm8w8"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sx=R("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ox=R("LogIn",[["path",{d:"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4",key:"u53s6r"}],["polyline",{points:"10 17 15 12 10 7",key:"1ail0h"}],["line",{x1:"15",x2:"3",y1:"12",y2:"12",key:"v6grx8"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ax=R("LogOut",[["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",key:"1uf3rs"}],["polyline",{points:"16 17 21 12 16 7",key:"1gabdz"}],["line",{x1:"21",x2:"9",y1:"12",y2:"12",key:"1uyos4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lx=R("MapPin",[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",key:"1r0f0z"}],["circle",{cx:"12",cy:"10",r:"3",key:"ilqhr7"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ux=R("MessageCircle",[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z",key:"vv11sd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cx=R("MessageSquareReply",[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",key:"1lielz"}],["path",{d:"m10 7-3 3 3 3",key:"1eugdv"}],["path",{d:"M17 13v-1a2 2 0 0 0-2-2H7",key:"ernfh3"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dx=R("MicOff",[["line",{x1:"2",x2:"22",y1:"2",y2:"22",key:"a6p6uj"}],["path",{d:"M18.89 13.23A7.12 7.12 0 0 0 19 12v-2",key:"80xlxr"}],["path",{d:"M5 10v2a7 7 0 0 0 12 5",key:"p2k8kg"}],["path",{d:"M15 9.34V5a3 3 0 0 0-5.68-1.33",key:"1gzdoj"}],["path",{d:"M9 9v3a3 3 0 0 0 5.12 2.12",key:"r2i35w"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22",key:"x3vr5v"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hx=R("Mic",[["path",{d:"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z",key:"131961"}],["path",{d:"M19 10v2a7 7 0 0 1-14 0v-2",key:"1vc78b"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22",key:"x3vr5v"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fx=R("Moon",[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",key:"a7tn18"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const px=R("NotebookPen",[["path",{d:"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4",key:"re6nr2"}],["path",{d:"M2 6h4",key:"aawbzj"}],["path",{d:"M2 10h4",key:"l0bgd4"}],["path",{d:"M2 14h4",key:"1gsvsf"}],["path",{d:"M2 18h4",key:"1bu2t1"}],["path",{d:"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z",key:"pqwjuv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mx=R("OctagonAlert",[["path",{d:"M12 16h.01",key:"1drbdi"}],["path",{d:"M12 8v4",key:"1got3b"}],["path",{d:"M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z",key:"1fd625"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gx=R("Package",[["path",{d:"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",key:"1a0edw"}],["path",{d:"M12 22V12",key:"d0xqtd"}],["path",{d:"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7",key:"yx3hmr"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _x=R("Pause",[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yx=R("PenLine",[["path",{d:"M12 20h9",key:"t2du7b"}],["path",{d:"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z",key:"1ykcvy"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vx=R("Pencil",[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",key:"1a8usu"}],["path",{d:"m15 5 4 4",key:"1mk7zo"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wx=R("Phone",[["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",key:"foiqr5"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kx=R("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ex=R("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cx=R("Printer",[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",key:"143wyd"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",key:"1itne7"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1",key:"1ue0tg"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sx=R("QrCode",[["rect",{width:"5",height:"5",x:"3",y:"3",rx:"1",key:"1tu5fj"}],["rect",{width:"5",height:"5",x:"16",y:"3",rx:"1",key:"1v8r4q"}],["rect",{width:"5",height:"5",x:"3",y:"16",rx:"1",key:"1x03jg"}],["path",{d:"M21 16h-3a2 2 0 0 0-2 2v3",key:"177gqh"}],["path",{d:"M21 21v.01",key:"ents32"}],["path",{d:"M12 7v3a2 2 0 0 1-2 2H7",key:"8crl2c"}],["path",{d:"M3 12h.01",key:"nlz23k"}],["path",{d:"M12 3h.01",key:"n36tog"}],["path",{d:"M12 16v.01",key:"133mhm"}],["path",{d:"M16 12h1",key:"1slzba"}],["path",{d:"M21 12v.01",key:"1lwtk9"}],["path",{d:"M12 21v-1",key:"1880an"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ix=R("RefreshCw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tx=R("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rx=R("Save",[["path",{d:"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",key:"1c8476"}],["path",{d:"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",key:"1ydtos"}],["path",{d:"M7 3v4a1 1 0 0 0 1 1h7",key:"t51u73"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nx=R("Search",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Px=R("SendHorizontal",[["path",{d:"M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z",key:"117uat"}],["path",{d:"M6 12h16",key:"s4cdu5"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ax=R("Send",[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",key:"1ffxy3"}],["path",{d:"m21.854 2.147-10.94 10.939",key:"12cjpa"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xx=R("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ox=R("Shield",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mx=R("Ship",[["path",{d:"M12 10.189V14",key:"1p8cqu"}],["path",{d:"M12 2v3",key:"qbqxhf"}],["path",{d:"M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6",key:"qpkstq"}],["path",{d:"M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76",key:"7tigtc"}],["path",{d:"M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",key:"1924j5"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bx=R("Snowflake",[["path",{d:"m10 20-1.25-2.5L6 18",key:"18frcb"}],["path",{d:"M10 4 8.75 6.5 6 6",key:"7mghy3"}],["path",{d:"m14 20 1.25-2.5L18 18",key:"1chtki"}],["path",{d:"m14 4 1.25 2.5L18 6",key:"1b4wsy"}],["path",{d:"m17 21-3-6h-4",key:"15hhxa"}],["path",{d:"m17 3-3 6 1.5 3",key:"11697g"}],["path",{d:"M2 12h6.5L10 9",key:"kv9z4n"}],["path",{d:"m20 10-1.5 2 1.5 2",key:"1swlpi"}],["path",{d:"M22 12h-6.5L14 15",key:"1mxi28"}],["path",{d:"m4 10 1.5 2L4 14",key:"k9enpj"}],["path",{d:"m7 21 3-6-1.5-3",key:"j8hb9u"}],["path",{d:"m7 3 3 6h4",key:"1otusx"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dx=R("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lx=R("Star",[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",key:"r04s7s"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fx=R("StickyNote",[["path",{d:"M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z",key:"qazsjp"}],["path",{d:"M15 3v4a2 2 0 0 0 2 2h4",key:"40519r"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ux=R("Sun",[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zx=R("Thermometer",[["path",{d:"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z",key:"17jzev"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bx=R("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vx=R("TriangleAlert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jx=R("Truck",[["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2",key:"wrbu53"}],["path",{d:"M15 18H9",key:"1lyqi6"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14",key:"lysw3i"}],["circle",{cx:"17",cy:"18",r:"2",key:"332jqn"}],["circle",{cx:"7",cy:"18",r:"2",key:"19iecd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hx=R("Type",[["polyline",{points:"4 7 4 4 20 4 20 7",key:"1nosan"}],["line",{x1:"9",x2:"15",y1:"20",y2:"20",key:"swin9y"}],["line",{x1:"12",x2:"12",y1:"4",y2:"20",key:"1tx1rr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wx=R("Undo2",[["path",{d:"M9 14 4 9l5-5",key:"102s5s"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",key:"f3b9sd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $x=R("Upload",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"17 8 12 3 7 8",key:"t8dd8p"}],["line",{x1:"12",x2:"12",y1:"3",y2:"15",key:"widbto"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qx=R("UserPlus",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}],["line",{x1:"19",x2:"19",y1:"8",y2:"14",key:"1bvyxn"}],["line",{x1:"22",x2:"16",y1:"11",y2:"11",key:"1shjgl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kx=R("User",[["path",{d:"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",key:"975kel"}],["circle",{cx:"12",cy:"7",r:"4",key:"17ys0d"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gx=R("Users",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87",key:"kshegd"}],["path",{d:"M16 3.13a4 4 0 0 1 0 7.75",key:"1da9ce"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qx=R("Volume2",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["path",{d:"M16 9a5 5 0 0 1 0 6",key:"1q6k2b"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728",key:"ijwkga"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yx=R("VolumeX",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15",key:"1ewh16"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15",key:"5ykzw1"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xx=R("Wrench",[["path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",key:"cbrjhi"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jx=R("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zx=R("Zap",[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]]);var e4=N_();function Fh(t,e){var n={};for(var s in t)Object.prototype.hasOwnProperty.call(t,s)&&e.indexOf(s)<0&&(n[s]=t[s]);if(t!=null&&typeof Object.getOwnPropertySymbols=="function")for(var a=0,s=Object.getOwnPropertySymbols(t);a<s.length;a++)e.indexOf(s[a])<0&&Object.prototype.propertyIsEnumerable.call(t,s[a])&&(n[s[a]]=t[s[a]]);return n}function xv(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const MT=xv,Ov=new Zr("auth","Firebase",xv());/**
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
 */const ol=new Wd("@firebase/auth");function bT(t,...e){ol.logLevel<=ge.WARN&&ol.warn(`Auth (${ei}): ${t}`,...e)}function za(t,...e){ol.logLevel<=ge.ERROR&&ol.error(`Auth (${ei}): ${t}`,...e)}/**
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
 */function yn(t,...e){throw Bh(t,...e)}function nn(t,...e){return Bh(t,...e)}function Uh(t,e,n){const s=Object.assign(Object.assign({},MT()),{[e]:n});return new Zr("auth","Firebase",s).create(e,{appName:t.name})}function Mn(t){return Uh(t,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function zh(t,e,n){const s=n;if(!(e instanceof s))throw s.name!==e.constructor.name&&yn(t,"argument-error"),Uh(t,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function Bh(t,...e){if(typeof t!="string"){const n=e[0],s=[...e.slice(1)];return s[0]&&(s[0].appName=t.name),t._errorFactory.create(n,...s)}return Ov.create(t,...e)}function Y(t,e,...n){if(!t)throw Bh(e,...n)}function An(t){const e="INTERNAL ASSERTION FAILED: "+t;throw za(e),new Error(e)}function Ln(t,e){t||An(e)}/**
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
 */function Ld(){var t;return typeof self<"u"&&((t=self.location)===null||t===void 0?void 0:t.href)||""}function DT(){return r_()==="http:"||r_()==="https:"}function r_(){var t;return typeof self<"u"&&((t=self.location)===null||t===void 0?void 0:t.protocol)||null}/**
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
 */function LT(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(DT()||Jw()||"connection"in navigator)?navigator.onLine:!0}function FT(){if(typeof navigator>"u")return null;const t=navigator;return t.languages&&t.languages[0]||t.language||null}/**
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
 */class vo{constructor(e,n){this.shortDelay=e,this.longDelay=n,Ln(n>e,"Short delay should be less than long delay!"),this.isMobile=Hd()||U_()}get(){return LT()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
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
 */function Vh(t,e){Ln(t.emulator,"Emulator should always be set here");const{url:n}=t.emulator;return e?`${n}${e.startsWith("/")?e.slice(1):e}`:n}/**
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
 */class Mv{static initialize(e,n,s){this.fetchImpl=e,n&&(this.headersImpl=n),s&&(this.responseImpl=s)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;An("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;An("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;An("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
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
 */const UT={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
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
 */const zT=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],BT=new vo(3e4,6e4);function Fl(t,e){return t.tenantId&&!e.tenantId?Object.assign(Object.assign({},e),{tenantId:t.tenantId}):e}async function Yi(t,e,n,s,a={}){return bv(t,a,async()=>{let l={},c={};s&&(e==="GET"?c=s:l={body:JSON.stringify(s)});const f=Wi(Object.assign({key:t.config.apiKey},c)).slice(1),p=await t._getAdditionalHeaders();p["Content-Type"]="application/json",t.languageCode&&(p["X-Firebase-Locale"]=t.languageCode);const g=Object.assign({method:e,headers:p},l);return Xw()||(g.referrerPolicy="no-referrer"),t.emulatorConfig&&Jr(t.emulatorConfig.host)&&(g.credentials="include"),Mv.fetch()(await Lv(t,t.config.apiHost,n,f),g)})}async function bv(t,e,n){t._canInitEmulator=!1;const s=Object.assign(Object.assign({},UT),e);try{const a=new VT(t),l=await Promise.race([n(),a.promise]);a.clearNetworkTimeout();const c=await l.json();if("needConfirmation"in c)throw Ua(t,"account-exists-with-different-credential",c);if(l.ok&&!("errorMessage"in c))return c;{const f=l.ok?c.errorMessage:c.error.message,[p,g]=f.split(" : ");if(p==="FEDERATED_USER_ID_ALREADY_LINKED")throw Ua(t,"credential-already-in-use",c);if(p==="EMAIL_EXISTS")throw Ua(t,"email-already-in-use",c);if(p==="USER_DISABLED")throw Ua(t,"user-disabled",c);const y=s[p]||p.toLowerCase().replace(/[_\s]+/g,"-");if(g)throw Uh(t,y,g);yn(t,y)}}catch(a){if(a instanceof vn)throw a;yn(t,"network-request-failed",{message:String(a)})}}async function Dv(t,e,n,s,a={}){const l=await Yi(t,e,n,s,a);return"mfaPendingCredential"in l&&yn(t,"multi-factor-auth-required",{_serverResponse:l}),l}async function Lv(t,e,n,s){const a=`${e}${n}?${s}`,l=t,c=l.config.emulator?Vh(t.config,a):`${t.config.apiScheme}://${a}`;return zT.includes(n)&&(await l._persistenceManagerAvailable,l._getPersistenceType()==="COOKIE")?l._getPersistence()._getFinalTarget(c).toString():c}class VT{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((n,s)=>{this.timer=setTimeout(()=>s(nn(this.auth,"network-request-failed")),BT.get())})}}function Ua(t,e,n){const s={appName:t.name};n.email&&(s.email=n.email),n.phoneNumber&&(s.phoneNumber=n.phoneNumber);const a=nn(t,e,s);return a.customData._tokenResponse=n,a}/**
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
 */async function jT(t,e){return Yi(t,"POST","/v1/accounts:delete",e)}async function al(t,e){return Yi(t,"POST","/v1/accounts:lookup",e)}/**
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
 */function Gs(t){if(t)try{const e=new Date(Number(t));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function HT(t,e=!1){const n=ce(t),s=await n.getIdToken(e),a=jh(s);Y(a&&a.exp&&a.auth_time&&a.iat,n.auth,"internal-error");const l=typeof a.firebase=="object"?a.firebase:void 0,c=l==null?void 0:l.sign_in_provider;return{claims:a,token:s,authTime:Gs(nd(a.auth_time)),issuedAtTime:Gs(nd(a.iat)),expirationTime:Gs(nd(a.exp)),signInProvider:c||null,signInSecondFactor:(l==null?void 0:l.sign_in_second_factor)||null}}function nd(t){return Number(t)*1e3}function jh(t){const[e,n,s]=t.split(".");if(e===void 0||n===void 0||s===void 0)return za("JWT malformed, contained fewer than 3 sections"),null;try{const a=Wa(n);return a?JSON.parse(a):(za("Failed to decode base64 JWT payload"),null)}catch(a){return za("Caught error parsing JWT payload as JSON",a==null?void 0:a.toString()),null}}function i_(t){const e=jh(t);return Y(e,"internal-error"),Y(typeof e.exp<"u","internal-error"),Y(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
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
 */async function so(t,e,n=!1){if(n)return e;try{return await e}catch(s){throw s instanceof vn&&WT(s)&&t.auth.currentUser===t&&await t.auth.signOut(),s}}function WT({code:t}){return t==="auth/user-disabled"||t==="auth/user-token-expired"}/**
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
 */class $T{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){var n;if(e){const s=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),s}else{this.errorBackoff=3e4;const a=((n=this.user.stsTokenManager.expirationTime)!==null&&n!==void 0?n:0)-Date.now()-3e5;return Math.max(0,a)}}schedule(e=!1){if(!this.isRunning)return;const n=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},n)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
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
 */class Fd{constructor(e,n){this.createdAt=e,this.lastLoginAt=n,this._initializeTime()}_initializeTime(){this.lastSignInTime=Gs(this.lastLoginAt),this.creationTime=Gs(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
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
 */async function ll(t){var e;const n=t.auth,s=await t.getIdToken(),a=await so(t,al(n,{idToken:s}));Y(a==null?void 0:a.users.length,n,"internal-error");const l=a.users[0];t._notifyReloadListener(l);const c=!((e=l.providerUserInfo)===null||e===void 0)&&e.length?Fv(l.providerUserInfo):[],f=KT(t.providerData,c),p=t.isAnonymous,g=!(t.email&&l.passwordHash)&&!(f!=null&&f.length),y=p?g:!1,v={uid:l.localId,displayName:l.displayName||null,photoURL:l.photoUrl||null,email:l.email||null,emailVerified:l.emailVerified||!1,phoneNumber:l.phoneNumber||null,tenantId:l.tenantId||null,providerData:f,metadata:new Fd(l.createdAt,l.lastLoginAt),isAnonymous:y};Object.assign(t,v)}async function qT(t){const e=ce(t);await ll(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function KT(t,e){return[...t.filter(s=>!e.some(a=>a.providerId===s.providerId)),...e]}function Fv(t){return t.map(e=>{var{providerId:n}=e,s=Fh(e,["providerId"]);return{providerId:n,uid:s.rawId||"",displayName:s.displayName||null,email:s.email||null,phoneNumber:s.phoneNumber||null,photoURL:s.photoUrl||null}})}/**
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
 */async function GT(t,e){const n=await bv(t,{},async()=>{const s=Wi({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:a,apiKey:l}=t.config,c=await Lv(t,a,"/v1/token",`key=${l}`),f=await t._getAdditionalHeaders();f["Content-Type"]="application/x-www-form-urlencoded";const p={method:"POST",headers:f,body:s};return t.emulatorConfig&&Jr(t.emulatorConfig.host)&&(p.credentials="include"),Mv.fetch()(c,p)});return{accessToken:n.access_token,expiresIn:n.expires_in,refreshToken:n.refresh_token}}async function QT(t,e){return Yi(t,"POST","/v2/accounts:revokeToken",Fl(t,e))}/**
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
 */class bi{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){Y(e.idToken,"internal-error"),Y(typeof e.idToken<"u","internal-error"),Y(typeof e.refreshToken<"u","internal-error");const n="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):i_(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,n)}updateFromIdToken(e){Y(e.length!==0,"internal-error");const n=i_(e);this.updateTokensAndExpiration(e,null,n)}async getToken(e,n=!1){return!n&&this.accessToken&&!this.isExpired?this.accessToken:(Y(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,n){const{accessToken:s,refreshToken:a,expiresIn:l}=await GT(e,n);this.updateTokensAndExpiration(s,a,Number(l))}updateTokensAndExpiration(e,n,s){this.refreshToken=n||null,this.accessToken=e||null,this.expirationTime=Date.now()+s*1e3}static fromJSON(e,n){const{refreshToken:s,accessToken:a,expirationTime:l}=n,c=new bi;return s&&(Y(typeof s=="string","internal-error",{appName:e}),c.refreshToken=s),a&&(Y(typeof a=="string","internal-error",{appName:e}),c.accessToken=a),l&&(Y(typeof l=="number","internal-error",{appName:e}),c.expirationTime=l),c}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new bi,this.toJSON())}_performRefresh(){return An("not implemented")}}/**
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
 */function nr(t,e){Y(typeof t=="string"||typeof t>"u","internal-error",{appName:e})}class en{constructor(e){var{uid:n,auth:s,stsTokenManager:a}=e,l=Fh(e,["uid","auth","stsTokenManager"]);this.providerId="firebase",this.proactiveRefresh=new $T(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=n,this.auth=s,this.stsTokenManager=a,this.accessToken=a.accessToken,this.displayName=l.displayName||null,this.email=l.email||null,this.emailVerified=l.emailVerified||!1,this.phoneNumber=l.phoneNumber||null,this.photoURL=l.photoURL||null,this.isAnonymous=l.isAnonymous||!1,this.tenantId=l.tenantId||null,this.providerData=l.providerData?[...l.providerData]:[],this.metadata=new Fd(l.createdAt||void 0,l.lastLoginAt||void 0)}async getIdToken(e){const n=await so(this,this.stsTokenManager.getToken(this.auth,e));return Y(n,this.auth,"internal-error"),this.accessToken!==n&&(this.accessToken=n,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),n}getIdTokenResult(e){return HT(this,e)}reload(){return qT(this)}_assign(e){this!==e&&(Y(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(n=>Object.assign({},n)),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const n=new en(Object.assign(Object.assign({},this),{auth:e,stsTokenManager:this.stsTokenManager._clone()}));return n.metadata._copy(this.metadata),n}_onReload(e){Y(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,n=!1){let s=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),s=!0),n&&await ll(this),await this.auth._persistUserIfCurrent(this),s&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(yt(this.auth.app))return Promise.reject(Mn(this.auth));const e=await this.getIdToken();return await so(this,jT(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return Object.assign(Object.assign({uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>Object.assign({},e)),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId},this.metadata.toJSON()),{apiKey:this.auth.config.apiKey,appName:this.auth.name})}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,n){var s,a,l,c,f,p,g,y;const v=(s=n.displayName)!==null&&s!==void 0?s:void 0,w=(a=n.email)!==null&&a!==void 0?a:void 0,N=(l=n.phoneNumber)!==null&&l!==void 0?l:void 0,D=(c=n.photoURL)!==null&&c!==void 0?c:void 0,U=(f=n.tenantId)!==null&&f!==void 0?f:void 0,z=(p=n._redirectEventId)!==null&&p!==void 0?p:void 0,fe=(g=n.createdAt)!==null&&g!==void 0?g:void 0,de=(y=n.lastLoginAt)!==null&&y!==void 0?y:void 0,{uid:ie,emailVerified:ee,isAnonymous:Ue,providerData:Re,stsTokenManager:ze}=n;Y(ie&&ze,e,"internal-error");const He=bi.fromJSON(this.name,ze);Y(typeof ie=="string",e,"internal-error"),nr(v,e.name),nr(w,e.name),Y(typeof ee=="boolean",e,"internal-error"),Y(typeof Ue=="boolean",e,"internal-error"),nr(N,e.name),nr(D,e.name),nr(U,e.name),nr(z,e.name),nr(fe,e.name),nr(de,e.name);const xt=new en({uid:ie,auth:e,email:w,emailVerified:ee,displayName:v,isAnonymous:Ue,photoURL:D,phoneNumber:N,tenantId:U,stsTokenManager:He,createdAt:fe,lastLoginAt:de});return Re&&Array.isArray(Re)&&(xt.providerData=Re.map(Ht=>Object.assign({},Ht))),z&&(xt._redirectEventId=z),xt}static async _fromIdTokenResponse(e,n,s=!1){const a=new bi;a.updateFromServerResponse(n);const l=new en({uid:n.localId,auth:e,stsTokenManager:a,isAnonymous:s});return await ll(l),l}static async _fromGetAccountInfoResponse(e,n,s){const a=n.users[0];Y(a.localId!==void 0,"internal-error");const l=a.providerUserInfo!==void 0?Fv(a.providerUserInfo):[],c=!(a.email&&a.passwordHash)&&!(l!=null&&l.length),f=new bi;f.updateFromIdToken(s);const p=new en({uid:a.localId,auth:e,stsTokenManager:f,isAnonymous:c}),g={uid:a.localId,displayName:a.displayName||null,photoURL:a.photoUrl||null,email:a.email||null,emailVerified:a.emailVerified||!1,phoneNumber:a.phoneNumber||null,tenantId:a.tenantId||null,providerData:l,metadata:new Fd(a.createdAt,a.lastLoginAt),isAnonymous:!(a.email&&a.passwordHash)&&!(l!=null&&l.length)};return Object.assign(p,g),p}}/**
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
 */const s_=new Map;function xn(t){Ln(t instanceof Function,"Expected a class definition");let e=s_.get(t);return e?(Ln(e instanceof t,"Instance stored in cache mismatched with class"),e):(e=new t,s_.set(t,e),e)}/**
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
 */class Uv{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,n){this.storage[e]=n}async _get(e){const n=this.storage[e];return n===void 0?null:n}async _remove(e){delete this.storage[e]}_addListener(e,n){}_removeListener(e,n){}}Uv.type="NONE";const o_=Uv;/**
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
 */function Ba(t,e,n){return`firebase:${t}:${e}:${n}`}class Di{constructor(e,n,s){this.persistence=e,this.auth=n,this.userKey=s;const{config:a,name:l}=this.auth;this.fullUserKey=Ba(this.userKey,a.apiKey,l),this.fullPersistenceKey=Ba("persistence",a.apiKey,l),this.boundEventHandler=n._onStorageEvent.bind(n),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const n=await al(this.auth,{idToken:e}).catch(()=>{});return n?en._fromGetAccountInfoResponse(this.auth,n,e):null}return en._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const n=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,n)return this.setCurrentUser(n)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,n,s="authUser"){if(!n.length)return new Di(xn(o_),e,s);const a=(await Promise.all(n.map(async g=>{if(await g._isAvailable())return g}))).filter(g=>g);let l=a[0]||xn(o_);const c=Ba(s,e.config.apiKey,e.name);let f=null;for(const g of n)try{const y=await g._get(c);if(y){let v;if(typeof y=="string"){const w=await al(e,{idToken:y}).catch(()=>{});if(!w)break;v=await en._fromGetAccountInfoResponse(e,w,y)}else v=en._fromJSON(e,y);g!==l&&(f=v),l=g;break}}catch{}const p=a.filter(g=>g._shouldAllowMigration);return!l._shouldAllowMigration||!p.length?new Di(l,e,s):(l=p[0],f&&await l._set(c,f.toJSON()),await Promise.all(n.map(async g=>{if(g!==l)try{await g._remove(c)}catch{}})),new Di(l,e,s))}}/**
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
 */function a_(t){const e=t.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(jv(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(zv(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(Wv(e))return"Blackberry";if($v(e))return"Webos";if(Bv(e))return"Safari";if((e.includes("chrome/")||Vv(e))&&!e.includes("edge/"))return"Chrome";if(Hv(e))return"Android";{const n=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,s=t.match(n);if((s==null?void 0:s.length)===2)return s[1]}return"Other"}function zv(t=ct()){return/firefox\//i.test(t)}function Bv(t=ct()){const e=t.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Vv(t=ct()){return/crios\//i.test(t)}function jv(t=ct()){return/iemobile/i.test(t)}function Hv(t=ct()){return/android/i.test(t)}function Wv(t=ct()){return/blackberry/i.test(t)}function $v(t=ct()){return/webos/i.test(t)}function Hh(t=ct()){return/iphone|ipad|ipod/i.test(t)||/macintosh/i.test(t)&&/mobile/i.test(t)}function YT(t=ct()){var e;return Hh(t)&&!!(!((e=window.navigator)===null||e===void 0)&&e.standalone)}function XT(){return Zw()&&document.documentMode===10}function qv(t=ct()){return Hh(t)||Hv(t)||$v(t)||Wv(t)||/windows phone/i.test(t)||jv(t)}/**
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
 */function Kv(t,e=[]){let n;switch(t){case"Browser":n=a_(ct());break;case"Worker":n=`${a_(ct())}-${t}`;break;default:n=t}const s=e.length?e.join(","):"FirebaseCore-web";return`${n}/JsCore/${ei}/${s}`}/**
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
 */class JT{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,n){const s=l=>new Promise((c,f)=>{try{const p=e(l);c(p)}catch(p){f(p)}});s.onAbort=n,this.queue.push(s);const a=this.queue.length-1;return()=>{this.queue[a]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const n=[];try{for(const s of this.queue)await s(e),s.onAbort&&n.push(s.onAbort)}catch(s){n.reverse();for(const a of n)try{a()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:s==null?void 0:s.message})}}}/**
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
 */async function ZT(t,e={}){return Yi(t,"GET","/v2/passwordPolicy",Fl(t,e))}/**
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
 */const eR=6;class tR{constructor(e){var n,s,a,l;const c=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=(n=c.minPasswordLength)!==null&&n!==void 0?n:eR,c.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=c.maxPasswordLength),c.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=c.containsLowercaseCharacter),c.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=c.containsUppercaseCharacter),c.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=c.containsNumericCharacter),c.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=c.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=(a=(s=e.allowedNonAlphanumericCharacters)===null||s===void 0?void 0:s.join(""))!==null&&a!==void 0?a:"",this.forceUpgradeOnSignin=(l=e.forceUpgradeOnSignin)!==null&&l!==void 0?l:!1,this.schemaVersion=e.schemaVersion}validatePassword(e){var n,s,a,l,c,f;const p={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,p),this.validatePasswordCharacterOptions(e,p),p.isValid&&(p.isValid=(n=p.meetsMinPasswordLength)!==null&&n!==void 0?n:!0),p.isValid&&(p.isValid=(s=p.meetsMaxPasswordLength)!==null&&s!==void 0?s:!0),p.isValid&&(p.isValid=(a=p.containsLowercaseLetter)!==null&&a!==void 0?a:!0),p.isValid&&(p.isValid=(l=p.containsUppercaseLetter)!==null&&l!==void 0?l:!0),p.isValid&&(p.isValid=(c=p.containsNumericCharacter)!==null&&c!==void 0?c:!0),p.isValid&&(p.isValid=(f=p.containsNonAlphanumericCharacter)!==null&&f!==void 0?f:!0),p}validatePasswordLengthOptions(e,n){const s=this.customStrengthOptions.minPasswordLength,a=this.customStrengthOptions.maxPasswordLength;s&&(n.meetsMinPasswordLength=e.length>=s),a&&(n.meetsMaxPasswordLength=e.length<=a)}validatePasswordCharacterOptions(e,n){this.updatePasswordCharacterOptionsStatuses(n,!1,!1,!1,!1);let s;for(let a=0;a<e.length;a++)s=e.charAt(a),this.updatePasswordCharacterOptionsStatuses(n,s>="a"&&s<="z",s>="A"&&s<="Z",s>="0"&&s<="9",this.allowedNonAlphanumericCharacters.includes(s))}updatePasswordCharacterOptionsStatuses(e,n,s,a,l){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=n)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=s)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=a)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=l))}}/**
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
 */class nR{constructor(e,n,s,a){this.app=e,this.heartbeatServiceProvider=n,this.appCheckServiceProvider=s,this.config=a,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new l_(this),this.idTokenSubscription=new l_(this),this.beforeStateQueue=new JT(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=Ov,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=a.sdkClientVersion,this._persistenceManagerAvailable=new Promise(l=>this._resolvePersistenceManagerAvailable=l)}_initializeWithPersistence(e,n){return n&&(this._popupRedirectResolver=xn(n)),this._initializationPromise=this.queue(async()=>{var s,a,l;if(!this._deleted&&(this.persistenceManager=await Di.create(this,e),(s=this._resolvePersistenceManagerAvailable)===null||s===void 0||s.call(this),!this._deleted)){if(!((a=this._popupRedirectResolver)===null||a===void 0)&&a._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(n),this.lastNotifiedUid=((l=this.currentUser)===null||l===void 0?void 0:l.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const n=await al(this,{idToken:e}),s=await en._fromGetAccountInfoResponse(this,n,e);await this.directlySetCurrentUser(s)}catch(n){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",n),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var n;if(yt(this.app)){const c=this.app.settings.authIdToken;return c?new Promise(f=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(c).then(f,f))}):this.directlySetCurrentUser(null)}const s=await this.assertedPersistence.getCurrentUser();let a=s,l=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const c=(n=this.redirectUser)===null||n===void 0?void 0:n._redirectEventId,f=a==null?void 0:a._redirectEventId,p=await this.tryRedirectSignIn(e);(!c||c===f)&&(p!=null&&p.user)&&(a=p.user,l=!0)}if(!a)return this.directlySetCurrentUser(null);if(!a._redirectEventId){if(l)try{await this.beforeStateQueue.runMiddleware(a)}catch(c){a=s,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(c))}return a?this.reloadAndSetCurrentUserOrClear(a):this.directlySetCurrentUser(null)}return Y(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===a._redirectEventId?this.directlySetCurrentUser(a):this.reloadAndSetCurrentUserOrClear(a)}async tryRedirectSignIn(e){let n=null;try{n=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return n}async reloadAndSetCurrentUserOrClear(e){try{await ll(e)}catch(n){if((n==null?void 0:n.code)!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=FT()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(yt(this.app))return Promise.reject(Mn(this));const n=e?ce(e):null;return n&&Y(n.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(n&&n._clone(this))}async _updateCurrentUser(e,n=!1){if(!this._deleted)return e&&Y(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),n||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return yt(this.app)?Promise.reject(Mn(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return yt(this.app)?Promise.reject(Mn(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(xn(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const n=this._getPasswordPolicyInternal();return n.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):n.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await ZT(this),n=new tR(e);this.tenantId===null?this._projectPasswordPolicy=n:this._tenantPasswordPolicies[this.tenantId]=n}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Zr("auth","Firebase",e())}onAuthStateChanged(e,n,s){return this.registerStateListener(this.authStateSubscription,e,n,s)}beforeAuthStateChanged(e,n){return this.beforeStateQueue.pushCallback(e,n)}onIdTokenChanged(e,n,s){return this.registerStateListener(this.idTokenSubscription,e,n,s)}authStateReady(){return new Promise((e,n)=>{if(this.currentUser)e();else{const s=this.onAuthStateChanged(()=>{s(),e()},n)}})}async revokeAccessToken(e){if(this.currentUser){const n=await this.currentUser.getIdToken(),s={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:n};this.tenantId!=null&&(s.tenantId=this.tenantId),await QT(this,s)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)===null||e===void 0?void 0:e.toJSON()}}async _setRedirectUser(e,n){const s=await this.getOrInitRedirectPersistenceManager(n);return e===null?s.removeCurrentUser():s.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const n=e&&xn(e)||this._popupRedirectResolver;Y(n,this,"argument-error"),this.redirectPersistenceManager=await Di.create(this,[xn(n._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var n,s;return this._isInitialized&&await this.queue(async()=>{}),((n=this._currentUser)===null||n===void 0?void 0:n._redirectEventId)===e?this._currentUser:((s=this.redirectUser)===null||s===void 0?void 0:s._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var e,n;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const s=(n=(e=this.currentUser)===null||e===void 0?void 0:e.uid)!==null&&n!==void 0?n:null;this.lastNotifiedUid!==s&&(this.lastNotifiedUid=s,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,n,s,a){if(this._deleted)return()=>{};const l=typeof n=="function"?n:n.next.bind(n);let c=!1;const f=this._isInitialized?Promise.resolve():this._initializationPromise;if(Y(f,this,"internal-error"),f.then(()=>{c||l(this.currentUser)}),typeof n=="function"){const p=e.addObserver(n,s,a);return()=>{c=!0,p()}}else{const p=e.addObserver(n);return()=>{c=!0,p()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return Y(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=Kv(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var e;const n={"X-Client-Version":this.clientVersion};this.app.options.appId&&(n["X-Firebase-gmpid"]=this.app.options.appId);const s=await((e=this.heartbeatServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getHeartbeatsHeader());s&&(n["X-Firebase-Client"]=s);const a=await this._getAppCheckToken();return a&&(n["X-Firebase-AppCheck"]=a),n}async _getAppCheckToken(){var e;if(yt(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const n=await((e=this.appCheckServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getToken());return n!=null&&n.error&&bT(`Error while retrieving App Check token: ${n.error}`),n==null?void 0:n.token}}function ii(t){return ce(t)}class l_{constructor(e){this.auth=e,this.observer=null,this.addObserver=lk(n=>this.observer=n)}get next(){return Y(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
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
 */let Wh={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function rR(t){Wh=t}function iR(t){return Wh.loadJS(t)}function sR(){return Wh.gapiScript}function oR(t){return`__${t}${Math.floor(Math.random()*1e6)}`}/**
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
 */function t4(t,e){const n=$i(t,"auth");if(n.isInitialized()){const a=n.getImmediate(),l=n.getOptions();if(Ys(l,e??{}))return a;yn(a,"already-initialized")}return n.initialize({options:e})}function aR(t,e){const n=(e==null?void 0:e.persistence)||[],s=(Array.isArray(n)?n:[n]).map(xn);e!=null&&e.errorMap&&t._updateErrorMap(e.errorMap),t._initializeWithPersistence(s,e==null?void 0:e.popupRedirectResolver)}/**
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
 */class Gv{constructor(e,n){this.providerId=e,this.signInMethod=n}toJSON(){return An("not implemented")}_getIdTokenResponse(e){return An("not implemented")}_linkToIdToken(e,n){return An("not implemented")}_getReauthenticationResolver(e){return An("not implemented")}}/**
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
 */async function Li(t,e){return Dv(t,"POST","/v1/accounts:signInWithIdp",Fl(t,e))}/**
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
 */const lR="http://localhost";class Gr extends Gv{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const n=new Gr(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(n.idToken=e.idToken),e.accessToken&&(n.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(n.nonce=e.nonce),e.pendingToken&&(n.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(n.accessToken=e.oauthToken,n.secret=e.oauthTokenSecret):yn("argument-error"),n}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const n=typeof e=="string"?JSON.parse(e):e,{providerId:s,signInMethod:a}=n,l=Fh(n,["providerId","signInMethod"]);if(!s||!a)return null;const c=new Gr(s,a);return c.idToken=l.idToken||void 0,c.accessToken=l.accessToken||void 0,c.secret=l.secret,c.nonce=l.nonce,c.pendingToken=l.pendingToken||null,c}_getIdTokenResponse(e){const n=this.buildRequest();return Li(e,n)}_linkToIdToken(e,n){const s=this.buildRequest();return s.idToken=n,Li(e,s)}_getReauthenticationResolver(e){const n=this.buildRequest();return n.autoCreate=!1,Li(e,n)}buildRequest(){const e={requestUri:lR,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const n={};this.idToken&&(n.id_token=this.idToken),this.accessToken&&(n.access_token=this.accessToken),this.secret&&(n.oauth_token_secret=this.secret),n.providerId=this.providerId,this.nonce&&!this.pendingToken&&(n.nonce=this.nonce),e.postBody=Wi(n)}return e}}/**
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
 */class wo{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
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
 */class ko extends wo{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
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
 */async function uR(t,e){return Dv(t,"POST","/v1/accounts:signUp",Fl(t,e))}/**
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
 */class wr{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,n,s,a=!1){const l=await en._fromIdTokenResponse(e,s,a),c=u_(s);return new wr({user:l,providerId:c,_tokenResponse:s,operationType:n})}static async _forOperation(e,n,s){await e._updateTokensIfNecessary(s,!0);const a=u_(s);return new wr({user:e,providerId:a,_tokenResponse:s,operationType:n})}}function u_(t){return t.providerId?t.providerId:"phoneNumber"in t?"phone":null}/**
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
 */async function n4(t){var e;if(yt(t.app))return Promise.reject(Mn(t));const n=ii(t);if(await n._initializationPromise,!((e=n.currentUser)===null||e===void 0)&&e.isAnonymous)return new wr({user:n.currentUser,providerId:null,operationType:"signIn"});const s=await uR(n,{returnSecureToken:!0}),a=await wr._fromIdTokenResponse(n,"signIn",s,!0);return await n._updateCurrentUser(a.user),a}/**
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
 */class ul extends vn{constructor(e,n,s,a){var l;super(n.code,n.message),this.operationType=s,this.user=a,Object.setPrototypeOf(this,ul.prototype),this.customData={appName:e.name,tenantId:(l=e.tenantId)!==null&&l!==void 0?l:void 0,_serverResponse:n.customData._serverResponse,operationType:s}}static _fromErrorAndOperation(e,n,s,a){return new ul(e,n,s,a)}}function Qv(t,e,n,s){return(e==="reauthenticate"?n._getReauthenticationResolver(t):n._getIdTokenResponse(t)).catch(l=>{throw l.code==="auth/multi-factor-auth-required"?ul._fromErrorAndOperation(t,l,e,s):l})}async function cR(t,e,n=!1){const s=await so(t,e._linkToIdToken(t.auth,await t.getIdToken()),n);return wr._forOperation(t,"link",s)}/**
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
 */async function dR(t,e,n=!1){const{auth:s}=t;if(yt(s.app))return Promise.reject(Mn(s));const a="reauthenticate";try{const l=await so(t,Qv(s,a,e,t),n);Y(l.idToken,s,"internal-error");const c=jh(l.idToken);Y(c,s,"internal-error");const{sub:f}=c;return Y(t.uid===f,s,"user-mismatch"),wr._forOperation(t,a,l)}catch(l){throw(l==null?void 0:l.code)==="auth/user-not-found"&&yn(s,"user-mismatch"),l}}/**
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
 */async function Yv(t,e,n=!1){if(yt(t.app))return Promise.reject(Mn(t));const s="signIn",a=await Qv(t,s,e),l=await wr._fromIdTokenResponse(t,s,a);return n||await t._updateCurrentUser(l.user),l}async function r4(t,e){return Yv(ii(t),e)}/**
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
 */function i4(t,e){return ce(t).setPersistence(e)}function s4(t,e,n,s){return ce(t).onIdTokenChanged(e,n,s)}function o4(t,e){return ce(t).updateCurrentUser(e)}function a4(t){return ce(t).signOut()}const cl="__sak";/**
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
 */class Xv{constructor(e,n){this.storageRetriever=e,this.type=n}_isAvailable(){try{return this.storage?(this.storage.setItem(cl,"1"),this.storage.removeItem(cl),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,n){return this.storage.setItem(e,JSON.stringify(n)),Promise.resolve()}_get(e){const n=this.storage.getItem(e);return Promise.resolve(n?JSON.parse(n):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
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
 */const hR=1e3,fR=10;class Jv extends Xv{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,n)=>this.onStorageEvent(e,n),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=qv(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const n of Object.keys(this.listeners)){const s=this.storage.getItem(n),a=this.localCache[n];s!==a&&e(n,a,s)}}onStorageEvent(e,n=!1){if(!e.key){this.forAllChangedKeys((c,f,p)=>{this.notifyListeners(c,p)});return}const s=e.key;n?this.detachListener():this.stopPolling();const a=()=>{const c=this.storage.getItem(s);!n&&this.localCache[s]===c||this.notifyListeners(s,c)},l=this.storage.getItem(s);XT()&&l!==e.newValue&&e.newValue!==e.oldValue?setTimeout(a,fR):a()}notifyListeners(e,n){this.localCache[e]=n;const s=this.listeners[e];if(s)for(const a of Array.from(s))a(n&&JSON.parse(n))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,n,s)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:n,newValue:s}),!0)})},hR)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,n){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,n){await super._set(e,n),this.localCache[e]=JSON.stringify(n)}async _get(e){const n=await super._get(e);return this.localCache[e]=JSON.stringify(n),n}async _remove(e){await super._remove(e),delete this.localCache[e]}}Jv.type="LOCAL";const l4=Jv;/**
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
 */class Zv extends Xv{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,n){}_removeListener(e,n){}}Zv.type="SESSION";const pR=Zv;/**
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
 */function mR(t){return Promise.all(t.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(n){return{fulfilled:!1,reason:n}}}))}/**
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
 */class Ul{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const n=this.receivers.find(a=>a.isListeningto(e));if(n)return n;const s=new Ul(e);return this.receivers.push(s),s}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const n=e,{eventId:s,eventType:a,data:l}=n.data,c=this.handlersMap[a];if(!(c!=null&&c.size))return;n.ports[0].postMessage({status:"ack",eventId:s,eventType:a});const f=Array.from(c).map(async g=>g(n.origin,l)),p=await mR(f);n.ports[0].postMessage({status:"done",eventId:s,eventType:a,response:p})}_subscribe(e,n){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(n)}_unsubscribe(e,n){this.handlersMap[e]&&n&&this.handlersMap[e].delete(n),(!n||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}Ul.receivers=[];/**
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
 */function $h(t="",e=10){let n="";for(let s=0;s<e;s++)n+=Math.floor(Math.random()*10);return t+n}/**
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
 */class gR{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,n,s=50){const a=typeof MessageChannel<"u"?new MessageChannel:null;if(!a)throw new Error("connection_unavailable");let l,c;return new Promise((f,p)=>{const g=$h("",20);a.port1.start();const y=setTimeout(()=>{p(new Error("unsupported_event"))},s);c={messageChannel:a,onMessage(v){const w=v;if(w.data.eventId===g)switch(w.data.status){case"ack":clearTimeout(y),l=setTimeout(()=>{p(new Error("timeout"))},3e3);break;case"done":clearTimeout(l),f(w.data.response);break;default:clearTimeout(y),clearTimeout(l),p(new Error("invalid_response"));break}}},this.handlers.add(c),a.port1.addEventListener("message",c.onMessage),this.target.postMessage({eventType:e,eventId:g,data:n},[a.port2])}).finally(()=>{c&&this.removeMessageHandler(c)})}}/**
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
 */function mn(){return window}function _R(t){mn().location.href=t}/**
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
 */function e1(){return typeof mn().WorkerGlobalScope<"u"&&typeof mn().importScripts=="function"}async function yR(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function vR(){var t;return((t=navigator==null?void 0:navigator.serviceWorker)===null||t===void 0?void 0:t.controller)||null}function wR(){return e1()?self:null}/**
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
 */const t1="firebaseLocalStorageDb",kR=1,dl="firebaseLocalStorage",n1="fbase_key";class Eo{constructor(e){this.request=e}toPromise(){return new Promise((e,n)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{n(this.request.error)})})}}function zl(t,e){return t.transaction([dl],e?"readwrite":"readonly").objectStore(dl)}function ER(){const t=indexedDB.deleteDatabase(t1);return new Eo(t).toPromise()}function Ud(){const t=indexedDB.open(t1,kR);return new Promise((e,n)=>{t.addEventListener("error",()=>{n(t.error)}),t.addEventListener("upgradeneeded",()=>{const s=t.result;try{s.createObjectStore(dl,{keyPath:n1})}catch(a){n(a)}}),t.addEventListener("success",async()=>{const s=t.result;s.objectStoreNames.contains(dl)?e(s):(s.close(),await ER(),e(await Ud()))})})}async function c_(t,e,n){const s=zl(t,!0).put({[n1]:e,value:n});return new Eo(s).toPromise()}async function CR(t,e){const n=zl(t,!1).get(e),s=await new Eo(n).toPromise();return s===void 0?null:s.value}function d_(t,e){const n=zl(t,!0).delete(e);return new Eo(n).toPromise()}const SR=800,IR=3;class r1{constructor(){this.type="LOCAL",this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.db?this.db:(this.db=await Ud(),this.db)}async _withRetries(e){let n=0;for(;;)try{const s=await this._openDb();return await e(s)}catch(s){if(n++>IR)throw s;this.db&&(this.db.close(),this.db=void 0)}}async initializeServiceWorkerMessaging(){return e1()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Ul._getInstance(wR()),this.receiver._subscribe("keyChanged",async(e,n)=>({keyProcessed:(await this._poll()).includes(n.key)})),this.receiver._subscribe("ping",async(e,n)=>["keyChanged"])}async initializeSender(){var e,n;if(this.activeServiceWorker=await yR(),!this.activeServiceWorker)return;this.sender=new gR(this.activeServiceWorker);const s=await this.sender._send("ping",{},800);s&&!((e=s[0])===null||e===void 0)&&e.fulfilled&&!((n=s[0])===null||n===void 0)&&n.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||vR()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{if(!indexedDB)return!1;const e=await Ud();return await c_(e,cl,"1"),await d_(e,cl),!0}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,n){return this._withPendingWrite(async()=>(await this._withRetries(s=>c_(s,e,n)),this.localCache[e]=n,this.notifyServiceWorker(e)))}async _get(e){const n=await this._withRetries(s=>CR(s,e));return this.localCache[e]=n,n}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(n=>d_(n,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){const e=await this._withRetries(a=>{const l=zl(a,!1).getAll();return new Eo(l).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];const n=[],s=new Set;if(e.length!==0)for(const{fbase_key:a,value:l}of e)s.add(a),JSON.stringify(this.localCache[a])!==JSON.stringify(l)&&(this.notifyListeners(a,l),n.push(a));for(const a of Object.keys(this.localCache))this.localCache[a]&&!s.has(a)&&(this.notifyListeners(a,null),n.push(a));return n}notifyListeners(e,n){this.localCache[e]=n;const s=this.listeners[e];if(s)for(const a of Array.from(s))a(n)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),SR)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,n){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}}r1.type="LOCAL";const u4=r1;new vo(3e4,6e4);/**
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
 */function Bl(t,e){return e?xn(e):(Y(t._popupRedirectResolver,t,"argument-error"),t._popupRedirectResolver)}/**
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
 */class qh extends Gv{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Li(e,this._buildIdpRequest())}_linkToIdToken(e,n){return Li(e,this._buildIdpRequest(n))}_getReauthenticationResolver(e){return Li(e,this._buildIdpRequest())}_buildIdpRequest(e){const n={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(n.idToken=e),n}}function TR(t){return Yv(t.auth,new qh(t),t.bypassAuthState)}function RR(t){const{auth:e,user:n}=t;return Y(n,e,"internal-error"),dR(n,new qh(t),t.bypassAuthState)}async function NR(t){const{auth:e,user:n}=t;return Y(n,e,"internal-error"),cR(n,new qh(t),t.bypassAuthState)}/**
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
 */class i1{constructor(e,n,s,a,l=!1){this.auth=e,this.resolver=s,this.user=a,this.bypassAuthState=l,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(n)?n:[n]}execute(){return new Promise(async(e,n)=>{this.pendingPromise={resolve:e,reject:n};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(s){this.reject(s)}})}async onAuthEvent(e){const{urlResponse:n,sessionId:s,postBody:a,tenantId:l,error:c,type:f}=e;if(c){this.reject(c);return}const p={auth:this.auth,requestUri:n,sessionId:s,tenantId:l||void 0,postBody:a||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(f)(p))}catch(g){this.reject(g)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return TR;case"linkViaPopup":case"linkViaRedirect":return NR;case"reauthViaPopup":case"reauthViaRedirect":return RR;default:yn(this.auth,"internal-error")}}resolve(e){Ln(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){Ln(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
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
 */const PR=new vo(2e3,1e4);async function c4(t,e,n){if(yt(t.app))return Promise.reject(nn(t,"operation-not-supported-in-this-environment"));const s=ii(t);zh(t,e,wo);const a=Bl(s,n);return new cr(s,"signInViaPopup",e,a).executeNotNull()}async function d4(t,e,n){const s=ce(t);zh(s.auth,e,wo);const a=Bl(s.auth,n);return new cr(s.auth,"linkViaPopup",e,a,s).executeNotNull()}class cr extends i1{constructor(e,n,s,a,l){super(e,n,a,l),this.provider=s,this.authWindow=null,this.pollId=null,cr.currentPopupAction&&cr.currentPopupAction.cancel(),cr.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return Y(e,this.auth,"internal-error"),e}async onExecution(){Ln(this.filter.length===1,"Popup operations only handle one event");const e=$h();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(n=>{this.reject(n)}),this.resolver._isIframeWebStorageSupported(this.auth,n=>{n||this.reject(nn(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)===null||e===void 0?void 0:e.associatedEvent)||null}cancel(){this.reject(nn(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,cr.currentPopupAction=null}pollUserCancellation(){const e=()=>{var n,s;if(!((s=(n=this.authWindow)===null||n===void 0?void 0:n.window)===null||s===void 0)&&s.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(nn(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,PR.get())};e()}}cr.currentPopupAction=null;/**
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
 */const AR="pendingRedirect",Va=new Map;class xR extends i1{constructor(e,n,s=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],n,void 0,s),this.eventId=null}async execute(){let e=Va.get(this.auth._key());if(!e){try{const s=await OR(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(s)}catch(n){e=()=>Promise.reject(n)}Va.set(this.auth._key(),e)}return this.bypassAuthState||Va.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const n=await this.auth._redirectUserForId(e.eventId);if(n)return this.user=n,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function OR(t,e){const n=o1(e),s=s1(t);if(!await s._isAvailable())return!1;const a=await s._get(n)==="true";return await s._remove(n),a}async function MR(t,e){return s1(t)._set(o1(e),"true")}function bR(t,e){Va.set(t._key(),e)}function s1(t){return xn(t._redirectPersistence)}function o1(t){return Ba(AR,t.config.apiKey,t.name)}/**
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
 */function h4(t,e,n){return DR(t,e,n)}async function DR(t,e,n){if(yt(t.app))return Promise.reject(Mn(t));const s=ii(t);zh(t,e,wo),await s._initializationPromise;const a=Bl(s,n);return await MR(a,s),a._openRedirect(s,e,"signInViaRedirect")}async function f4(t,e){return await ii(t)._initializationPromise,a1(t,e,!1)}async function a1(t,e,n=!1){if(yt(t.app))return Promise.reject(Mn(t));const s=ii(t),a=Bl(s,e),c=await new xR(s,a,n).execute();return c&&!n&&(delete c.user._redirectEventId,await s._persistUserIfCurrent(c.user),await s._setRedirectUser(null,e)),c}/**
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
 */const LR=600*1e3;class FR{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let n=!1;return this.consumers.forEach(s=>{this.isEventForConsumer(e,s)&&(n=!0,this.sendToConsumer(e,s),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!UR(e)||(this.hasHandledPotentialRedirect=!0,n||(this.queuedRedirectEvent=e,n=!0)),n}sendToConsumer(e,n){var s;if(e.error&&!l1(e)){const a=((s=e.error.code)===null||s===void 0?void 0:s.split("auth/")[1])||"internal-error";n.onError(nn(this.auth,a))}else n.onAuthEvent(e)}isEventForConsumer(e,n){const s=n.eventId===null||!!e.eventId&&e.eventId===n.eventId;return n.filter.includes(e.type)&&s}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=LR&&this.cachedEventUids.clear(),this.cachedEventUids.has(h_(e))}saveEventToCache(e){this.cachedEventUids.add(h_(e)),this.lastProcessedEventTime=Date.now()}}function h_(t){return[t.type,t.eventId,t.sessionId,t.tenantId].filter(e=>e).join("-")}function l1({type:t,error:e}){return t==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function UR(t){switch(t.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return l1(t);default:return!1}}/**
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
 */async function zR(t,e={}){return Yi(t,"GET","/v1/projects",e)}/**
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
 */const BR=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,VR=/^https?/;async function jR(t){if(t.config.emulator)return;const{authorizedDomains:e}=await zR(t);for(const n of e)try{if(HR(n))return}catch{}yn(t,"unauthorized-domain")}function HR(t){const e=Ld(),{protocol:n,hostname:s}=new URL(e);if(t.startsWith("chrome-extension://")){const c=new URL(t);return c.hostname===""&&s===""?n==="chrome-extension:"&&t.replace("chrome-extension://","")===e.replace("chrome-extension://",""):n==="chrome-extension:"&&c.hostname===s}if(!VR.test(n))return!1;if(BR.test(t))return s===t;const a=t.replace(/\./g,"\\.");return new RegExp("^(.+\\."+a+"|"+a+")$","i").test(s)}/**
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
 */const WR=new vo(3e4,6e4);function f_(){const t=mn().___jsl;if(t!=null&&t.H){for(const e of Object.keys(t.H))if(t.H[e].r=t.H[e].r||[],t.H[e].L=t.H[e].L||[],t.H[e].r=[...t.H[e].L],t.CP)for(let n=0;n<t.CP.length;n++)t.CP[n]=null}}function $R(t){return new Promise((e,n)=>{var s,a,l;function c(){f_(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{f_(),n(nn(t,"network-request-failed"))},timeout:WR.get()})}if(!((a=(s=mn().gapi)===null||s===void 0?void 0:s.iframes)===null||a===void 0)&&a.Iframe)e(gapi.iframes.getContext());else if(!((l=mn().gapi)===null||l===void 0)&&l.load)c();else{const f=oR("iframefcb");return mn()[f]=()=>{gapi.load?c():n(nn(t,"network-request-failed"))},iR(`${sR()}?onload=${f}`).catch(p=>n(p))}}).catch(e=>{throw ja=null,e})}let ja=null;function qR(t){return ja=ja||$R(t),ja}/**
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
 */const KR=new vo(5e3,15e3),GR="__/auth/iframe",QR="emulator/auth/iframe",YR={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},XR=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function JR(t){const e=t.config;Y(e.authDomain,t,"auth-domain-config-required");const n=e.emulator?Vh(e,QR):`https://${t.config.authDomain}/${GR}`,s={apiKey:e.apiKey,appName:t.name,v:ei},a=XR.get(t.config.apiHost);a&&(s.eid=a);const l=t._getFrameworks();return l.length&&(s.fw=l.join(",")),`${n}?${Wi(s).slice(1)}`}async function ZR(t){const e=await qR(t),n=mn().gapi;return Y(n,t,"internal-error"),e.open({where:document.body,url:JR(t),messageHandlersFilter:n.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:YR,dontclear:!0},s=>new Promise(async(a,l)=>{await s.restyle({setHideOnLeave:!1});const c=nn(t,"network-request-failed"),f=mn().setTimeout(()=>{l(c)},KR.get());function p(){mn().clearTimeout(f),a(s)}s.ping(p).then(p,()=>{l(c)})}))}/**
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
 */const eN={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},tN=500,nN=600,rN="_blank",iN="http://localhost";class p_{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function sN(t,e,n,s=tN,a=nN){const l=Math.max((window.screen.availHeight-a)/2,0).toString(),c=Math.max((window.screen.availWidth-s)/2,0).toString();let f="";const p=Object.assign(Object.assign({},eN),{width:s.toString(),height:a.toString(),top:l,left:c}),g=ct().toLowerCase();n&&(f=Vv(g)?rN:n),zv(g)&&(e=e||iN,p.scrollbars="yes");const y=Object.entries(p).reduce((w,[N,D])=>`${w}${N}=${D},`,"");if(YT(g)&&f!=="_self")return oN(e||"",f),new p_(null);const v=window.open(e||"",f,y);Y(v,t,"popup-blocked");try{v.focus()}catch{}return new p_(v)}function oN(t,e){const n=document.createElement("a");n.href=t,n.target=e;const s=document.createEvent("MouseEvent");s.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),n.dispatchEvent(s)}/**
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
 */const aN="__/auth/handler",lN="emulator/auth/handler",uN=encodeURIComponent("fac");async function m_(t,e,n,s,a,l){Y(t.config.authDomain,t,"auth-domain-config-required"),Y(t.config.apiKey,t,"invalid-api-key");const c={apiKey:t.config.apiKey,appName:t.name,authType:n,redirectUrl:s,v:ei,eventId:a};if(e instanceof wo){e.setDefaultLanguage(t.languageCode),c.providerId=e.providerId||"",$a(e.getCustomParameters())||(c.customParameters=JSON.stringify(e.getCustomParameters()));for(const[y,v]of Object.entries({}))c[y]=v}if(e instanceof ko){const y=e.getScopes().filter(v=>v!=="");y.length>0&&(c.scopes=y.join(","))}t.tenantId&&(c.tid=t.tenantId);const f=c;for(const y of Object.keys(f))f[y]===void 0&&delete f[y];const p=await t._getAppCheckToken(),g=p?`#${uN}=${encodeURIComponent(p)}`:"";return`${cN(t)}?${Wi(f).slice(1)}${g}`}function cN({config:t}){return t.emulator?Vh(t,lN):`https://${t.authDomain}/${aN}`}/**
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
 */const rd="webStorageSupport";class dN{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=pR,this._completeRedirectFn=a1,this._overrideRedirectResult=bR}async _openPopup(e,n,s,a){var l;Ln((l=this.eventManagers[e._key()])===null||l===void 0?void 0:l.manager,"_initialize() not called before _openPopup()");const c=await m_(e,n,s,Ld(),a);return sN(e,c,$h())}async _openRedirect(e,n,s,a){await this._originValidation(e);const l=await m_(e,n,s,Ld(),a);return _R(l),new Promise(()=>{})}_initialize(e){const n=e._key();if(this.eventManagers[n]){const{manager:a,promise:l}=this.eventManagers[n];return a?Promise.resolve(a):(Ln(l,"If manager is not set, promise should be"),l)}const s=this.initAndGetManager(e);return this.eventManagers[n]={promise:s},s.catch(()=>{delete this.eventManagers[n]}),s}async initAndGetManager(e){const n=await ZR(e),s=new FR(e);return n.register("authEvent",a=>(Y(a==null?void 0:a.authEvent,e,"invalid-auth-event"),{status:s.onEvent(a.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:s},this.iframes[e._key()]=n,s}_isIframeWebStorageSupported(e,n){this.iframes[e._key()].send(rd,{type:rd},a=>{var l;const c=(l=a==null?void 0:a[0])===null||l===void 0?void 0:l[rd];c!==void 0&&n(!!c),yn(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const n=e._key();return this.originValidationPromises[n]||(this.originValidationPromises[n]=jR(e)),this.originValidationPromises[n]}get _shouldInitProactively(){return qv()||Bv()||Hh()}}const p4=dN;var g_="@firebase/auth",__="1.10.8";/**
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
 */class hN{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)===null||e===void 0?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const n=this.auth.onIdTokenChanged(s=>{e((s==null?void 0:s.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,n),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const n=this.internalListeners.get(e);n&&(this.internalListeners.delete(e),n(),this.updateProactiveRefresh())}assertAuthConfigured(){Y(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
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
 */function fN(t){switch(t){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function pN(t){rn(new kt("auth",(e,{options:n})=>{const s=e.getProvider("app").getImmediate(),a=e.getProvider("heartbeat"),l=e.getProvider("app-check-internal"),{apiKey:c,authDomain:f}=s.options;Y(c&&!c.includes(":"),"invalid-api-key",{appName:s.name});const p={apiKey:c,authDomain:f,clientPlatform:t,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Kv(t)},g=new nR(s,a,l,p);return aR(g,n),g},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,n,s)=>{e.getProvider("auth-internal").initialize()})),rn(new kt("auth-internal",e=>{const n=ii(e.getProvider("auth").getImmediate());return(s=>new hN(s))(n)},"PRIVATE").setInstantiationMode("EXPLICIT")),wt(g_,__,fN(t)),wt(g_,__,"esm2017")}/**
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
 */const mN=300;Gw("authIdTokenMaxAge");function gN(){var t,e;return(e=(t=document.getElementsByTagName("head"))===null||t===void 0?void 0:t[0])!==null&&e!==void 0?e:document}rR({loadJS(t){return new Promise((e,n)=>{const s=document.createElement("script");s.setAttribute("src",t),s.onload=e,s.onerror=a=>{const l=nn("internal-error");l.customData=a,n(l)},s.type="text/javascript",s.charset="UTF-8",gN().appendChild(s)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});pN("Browser");const u1="@firebase/installations",Kh="0.6.18";/**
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
 */const c1=1e4,d1=`w:${Kh}`,h1="FIS_v2",_N="https://firebaseinstallations.googleapis.com/v1",yN=3600*1e3,vN="installations",wN="Installations";/**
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
 */const kN={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"not-registered":"Firebase Installation is not registered.","installation-not-found":"Firebase Installation not found.","request-failed":'{$requestName} request failed with error "{$serverCode} {$serverStatus}: {$serverMessage}"',"app-offline":"Could not process request. Application offline.","delete-pending-registration":"Can't delete installation while there is a pending registration request."},Qr=new Zr(vN,wN,kN);function f1(t){return t instanceof vn&&t.code.includes("request-failed")}/**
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
 */function p1({projectId:t}){return`${_N}/projects/${t}/installations`}function m1(t){return{token:t.token,requestStatus:2,expiresIn:CN(t.expiresIn),creationTime:Date.now()}}async function g1(t,e){const s=(await e.json()).error;return Qr.create("request-failed",{requestName:t,serverCode:s.code,serverMessage:s.message,serverStatus:s.status})}function _1({apiKey:t}){return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t})}function EN(t,{refreshToken:e}){const n=_1(t);return n.append("Authorization",SN(e)),n}async function y1(t){const e=await t();return e.status>=500&&e.status<600?t():e}function CN(t){return Number(t.replace("s","000"))}function SN(t){return`${h1} ${t}`}/**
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
 */async function IN({appConfig:t,heartbeatServiceProvider:e},{fid:n}){const s=p1(t),a=_1(t),l=e.getImmediate({optional:!0});if(l){const g=await l.getHeartbeatsHeader();g&&a.append("x-firebase-client",g)}const c={fid:n,authVersion:h1,appId:t.appId,sdkVersion:d1},f={method:"POST",headers:a,body:JSON.stringify(c)},p=await y1(()=>fetch(s,f));if(p.ok){const g=await p.json();return{fid:g.fid||n,registrationStatus:2,refreshToken:g.refreshToken,authToken:m1(g.authToken)}}else throw await g1("Create Installation",p)}/**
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
 */function TN(t){return btoa(String.fromCharCode(...t)).replace(/\+/g,"-").replace(/\//g,"_")}/**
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
 */const RN=/^[cdef][\w-]{21}$/,zd="";function NN(){try{const t=new Uint8Array(17);(self.crypto||self.msCrypto).getRandomValues(t),t[0]=112+t[0]%16;const n=PN(t);return RN.test(n)?n:zd}catch{return zd}}function PN(t){return TN(t).substr(0,22)}/**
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
 */function Vl(t){return`${t.appName}!${t.appId}`}/**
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
 */const w1=new Map;function k1(t,e){const n=Vl(t);E1(n,e),AN(n,e)}function E1(t,e){const n=w1.get(t);if(n)for(const s of n)s(e)}function AN(t,e){const n=xN();n&&n.postMessage({key:t,fid:e}),ON()}let zr=null;function xN(){return!zr&&"BroadcastChannel"in self&&(zr=new BroadcastChannel("[Firebase] FID Change"),zr.onmessage=t=>{E1(t.data.key,t.data.fid)}),zr}function ON(){w1.size===0&&zr&&(zr.close(),zr=null)}/**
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
 */const MN="firebase-installations-database",bN=1,Yr="firebase-installations-store";let id=null;function Gh(){return id||(id=pl(MN,bN,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(Yr)}}})),id}async function hl(t,e){const n=Vl(t),a=(await Gh()).transaction(Yr,"readwrite"),l=a.objectStore(Yr),c=await l.get(n);return await l.put(e,n),await a.done,(!c||c.fid!==e.fid)&&k1(t,e.fid),e}async function C1(t){const e=Vl(t),s=(await Gh()).transaction(Yr,"readwrite");await s.objectStore(Yr).delete(e),await s.done}async function jl(t,e){const n=Vl(t),a=(await Gh()).transaction(Yr,"readwrite"),l=a.objectStore(Yr),c=await l.get(n),f=e(c);return f===void 0?await l.delete(n):await l.put(f,n),await a.done,f&&(!c||c.fid!==f.fid)&&k1(t,f.fid),f}/**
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
 */async function Qh(t){let e;const n=await jl(t.appConfig,s=>{const a=DN(s),l=LN(t,a);return e=l.registrationPromise,l.installationEntry});return n.fid===zd?{installationEntry:await e}:{installationEntry:n,registrationPromise:e}}function DN(t){const e=t||{fid:NN(),registrationStatus:0};return S1(e)}function LN(t,e){if(e.registrationStatus===0){if(!navigator.onLine){const a=Promise.reject(Qr.create("app-offline"));return{installationEntry:e,registrationPromise:a}}const n={fid:e.fid,registrationStatus:1,registrationTime:Date.now()},s=FN(t,n);return{installationEntry:n,registrationPromise:s}}else return e.registrationStatus===1?{installationEntry:e,registrationPromise:UN(t)}:{installationEntry:e}}async function FN(t,e){try{const n=await IN(t,e);return hl(t.appConfig,n)}catch(n){throw f1(n)&&n.customData.serverCode===409?await C1(t.appConfig):await hl(t.appConfig,{fid:e.fid,registrationStatus:0}),n}}async function UN(t){let e=await y_(t.appConfig);for(;e.registrationStatus===1;)await v1(100),e=await y_(t.appConfig);if(e.registrationStatus===0){const{installationEntry:n,registrationPromise:s}=await Qh(t);return s||n}return e}function y_(t){return jl(t,e=>{if(!e)throw Qr.create("installation-not-found");return S1(e)})}function S1(t){return zN(t)?{fid:t.fid,registrationStatus:0}:t}function zN(t){return t.registrationStatus===1&&t.registrationTime+c1<Date.now()}/**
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
 */async function BN({appConfig:t,heartbeatServiceProvider:e},n){const s=VN(t,n),a=EN(t,n),l=e.getImmediate({optional:!0});if(l){const g=await l.getHeartbeatsHeader();g&&a.append("x-firebase-client",g)}const c={installation:{sdkVersion:d1,appId:t.appId}},f={method:"POST",headers:a,body:JSON.stringify(c)},p=await y1(()=>fetch(s,f));if(p.ok){const g=await p.json();return m1(g)}else throw await g1("Generate Auth Token",p)}function VN(t,{fid:e}){return`${p1(t)}/${e}/authTokens:generate`}/**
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
 */async function Yh(t,e=!1){let n;const s=await jl(t.appConfig,l=>{if(!I1(l))throw Qr.create("not-registered");const c=l.authToken;if(!e&&WN(c))return l;if(c.requestStatus===1)return n=jN(t,e),l;{if(!navigator.onLine)throw Qr.create("app-offline");const f=qN(l);return n=HN(t,f),f}});return n?await n:s.authToken}async function jN(t,e){let n=await v_(t.appConfig);for(;n.authToken.requestStatus===1;)await v1(100),n=await v_(t.appConfig);const s=n.authToken;return s.requestStatus===0?Yh(t,e):s}function v_(t){return jl(t,e=>{if(!I1(e))throw Qr.create("not-registered");const n=e.authToken;return KN(n)?Object.assign(Object.assign({},e),{authToken:{requestStatus:0}}):e})}async function HN(t,e){try{const n=await BN(t,e),s=Object.assign(Object.assign({},e),{authToken:n});return await hl(t.appConfig,s),n}catch(n){if(f1(n)&&(n.customData.serverCode===401||n.customData.serverCode===404))await C1(t.appConfig);else{const s=Object.assign(Object.assign({},e),{authToken:{requestStatus:0}});await hl(t.appConfig,s)}throw n}}function I1(t){return t!==void 0&&t.registrationStatus===2}function WN(t){return t.requestStatus===2&&!$N(t)}function $N(t){const e=Date.now();return e<t.creationTime||t.creationTime+t.expiresIn<e+yN}function qN(t){const e={requestStatus:1,requestTime:Date.now()};return Object.assign(Object.assign({},t),{authToken:e})}function KN(t){return t.requestStatus===1&&t.requestTime+c1<Date.now()}/**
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
 */async function GN(t){const e=t,{installationEntry:n,registrationPromise:s}=await Qh(e);return s?s.catch(console.error):Yh(e).catch(console.error),n.fid}/**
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
 */async function QN(t,e=!1){const n=t;return await YN(n),(await Yh(n,e)).token}async function YN(t){const{registrationPromise:e}=await Qh(t);e&&await e}/**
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
 */function XN(t){if(!t||!t.options)throw sd("App Configuration");if(!t.name)throw sd("App Name");const e=["projectId","apiKey","appId"];for(const n of e)if(!t.options[n])throw sd(n);return{appName:t.name,projectId:t.options.projectId,apiKey:t.options.apiKey,appId:t.options.appId}}function sd(t){return Qr.create("missing-app-config-values",{valueName:t})}/**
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
 */const T1="installations",JN="installations-internal",ZN=t=>{const e=t.getProvider("app").getImmediate(),n=XN(e),s=$i(e,"heartbeat");return{app:e,appConfig:n,heartbeatServiceProvider:s,_delete:()=>Promise.resolve()}},eP=t=>{const e=t.getProvider("app").getImmediate(),n=$i(e,T1).getImmediate();return{getId:()=>GN(n),getToken:a=>QN(n,a)}};function tP(){rn(new kt(T1,ZN,"PUBLIC")),rn(new kt(JN,eP,"PRIVATE"))}tP();wt(u1,Kh);wt(u1,Kh,"esm2017");/**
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
 */const nP="/firebase-messaging-sw.js",rP="/firebase-cloud-messaging-push-scope",R1="BDOU99-h67HcA6JeFXHbSNMu7e2yNNu3RzoMj8TM4W88jITfq7ZmPvIM1Iv-4_l2LxQcYwhqby2xGpWwzjfAnG4",iP="https://fcmregistrations.googleapis.com/v1",N1="google.c.a.c_id",sP="google.c.a.c_l",oP="google.c.a.ts",aP="google.c.a.e",w_=1e4;var k_;(function(t){t[t.DATA_MESSAGE=1]="DATA_MESSAGE",t[t.DISPLAY_NOTIFICATION=3]="DISPLAY_NOTIFICATION"})(k_||(k_={}));/**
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
 */var oo;(function(t){t.PUSH_RECEIVED="push-received",t.NOTIFICATION_CLICKED="notification-clicked"})(oo||(oo={}));/**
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
 */function Nn(t){const e=new Uint8Array(t);return btoa(String.fromCharCode(...e)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_")}function lP(t){const e="=".repeat((4-t.length%4)%4),n=(t+e).replace(/\-/g,"+").replace(/_/g,"/"),s=atob(n),a=new Uint8Array(s.length);for(let l=0;l<s.length;++l)a[l]=s.charCodeAt(l);return a}/**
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
 */const od="fcm_token_details_db",uP=5,E_="fcm_token_object_Store";async function cP(t){if("databases"in indexedDB&&!(await indexedDB.databases()).map(l=>l.name).includes(od))return null;let e=null;return(await pl(od,uP,{upgrade:async(s,a,l,c)=>{var f;if(a<2||!s.objectStoreNames.contains(E_))return;const p=c.objectStore(E_),g=await p.index("fcmSenderId").get(t);if(await p.clear(),!!g){if(a===2){const y=g;if(!y.auth||!y.p256dh||!y.endpoint)return;e={token:y.fcmToken,createTime:(f=y.createTime)!==null&&f!==void 0?f:Date.now(),subscriptionOptions:{auth:y.auth,p256dh:y.p256dh,endpoint:y.endpoint,swScope:y.swScope,vapidKey:typeof y.vapidKey=="string"?y.vapidKey:Nn(y.vapidKey)}}}else if(a===3){const y=g;e={token:y.fcmToken,createTime:y.createTime,subscriptionOptions:{auth:Nn(y.auth),p256dh:Nn(y.p256dh),endpoint:y.endpoint,swScope:y.swScope,vapidKey:Nn(y.vapidKey)}}}else if(a===4){const y=g;e={token:y.fcmToken,createTime:y.createTime,subscriptionOptions:{auth:Nn(y.auth),p256dh:Nn(y.p256dh),endpoint:y.endpoint,swScope:y.swScope,vapidKey:Nn(y.vapidKey)}}}}}})).close(),await Wc(od),await Wc("fcm_vapid_details_db"),await Wc("undefined"),dP(e)?e:null}function dP(t){if(!t||!t.subscriptionOptions)return!1;const{subscriptionOptions:e}=t;return typeof t.createTime=="number"&&t.createTime>0&&typeof t.token=="string"&&t.token.length>0&&typeof e.auth=="string"&&e.auth.length>0&&typeof e.p256dh=="string"&&e.p256dh.length>0&&typeof e.endpoint=="string"&&e.endpoint.length>0&&typeof e.swScope=="string"&&e.swScope.length>0&&typeof e.vapidKey=="string"&&e.vapidKey.length>0}/**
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
 */const hP="firebase-messaging-database",fP=1,Xr="firebase-messaging-store";let ad=null;function Xh(){return ad||(ad=pl(hP,fP,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(Xr)}}})),ad}async function P1(t){const e=Zh(t),s=await(await Xh()).transaction(Xr).objectStore(Xr).get(e);if(s)return s;{const a=await cP(t.appConfig.senderId);if(a)return await Jh(t,a),a}}async function Jh(t,e){const n=Zh(t),a=(await Xh()).transaction(Xr,"readwrite");return await a.objectStore(Xr).put(e,n),await a.done,e}async function pP(t){const e=Zh(t),s=(await Xh()).transaction(Xr,"readwrite");await s.objectStore(Xr).delete(e),await s.done}function Zh({appConfig:t}){return t.appId}/**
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
 */const mP={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"only-available-in-window":"This method is available in a Window context.","only-available-in-sw":"This method is available in a service worker context.","permission-default":"The notification permission was not granted and dismissed instead.","permission-blocked":"The notification permission was not granted and blocked instead.","unsupported-browser":"This browser doesn't support the API's required to use the Firebase SDK.","indexed-db-unsupported":"This browser doesn't support indexedDb.open() (ex. Safari iFrame, Firefox Private Browsing, etc)","failed-service-worker-registration":"We are unable to register the default service worker. {$browserErrorMessage}","token-subscribe-failed":"A problem occurred while subscribing the user to FCM: {$errorInfo}","token-subscribe-no-token":"FCM returned no token when subscribing the user to push.","token-unsubscribe-failed":"A problem occurred while unsubscribing the user from FCM: {$errorInfo}","token-update-failed":"A problem occurred while updating the user from FCM: {$errorInfo}","token-update-no-token":"FCM returned no token when updating the user to push.","use-sw-after-get-token":"The useServiceWorker() method may only be called once and must be called before calling getToken() to ensure your service worker is used.","invalid-sw-registration":"The input to useServiceWorker() must be a ServiceWorkerRegistration.","invalid-bg-handler":"The input to setBackgroundMessageHandler() must be a function.","invalid-vapid-key":"The public VAPID key must be a string.","use-vapid-key-after-get-token":"The usePublicVapidKey() method may only be called once and must be called before calling getToken() to ensure your VAPID key is used."},it=new Zr("messaging","Messaging",mP);/**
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
 */async function gP(t,e){const n=await tf(t),s=x1(e),a={method:"POST",headers:n,body:JSON.stringify(s)};let l;try{l=await(await fetch(ef(t.appConfig),a)).json()}catch(c){throw it.create("token-subscribe-failed",{errorInfo:c==null?void 0:c.toString()})}if(l.error){const c=l.error.message;throw it.create("token-subscribe-failed",{errorInfo:c})}if(!l.token)throw it.create("token-subscribe-no-token");return l.token}async function _P(t,e){const n=await tf(t),s=x1(e.subscriptionOptions),a={method:"PATCH",headers:n,body:JSON.stringify(s)};let l;try{l=await(await fetch(`${ef(t.appConfig)}/${e.token}`,a)).json()}catch(c){throw it.create("token-update-failed",{errorInfo:c==null?void 0:c.toString()})}if(l.error){const c=l.error.message;throw it.create("token-update-failed",{errorInfo:c})}if(!l.token)throw it.create("token-update-no-token");return l.token}async function A1(t,e){const s={method:"DELETE",headers:await tf(t)};try{const l=await(await fetch(`${ef(t.appConfig)}/${e}`,s)).json();if(l.error){const c=l.error.message;throw it.create("token-unsubscribe-failed",{errorInfo:c})}}catch(a){throw it.create("token-unsubscribe-failed",{errorInfo:a==null?void 0:a.toString()})}}function ef({projectId:t}){return`${iP}/projects/${t}/registrations`}async function tf({appConfig:t,installations:e}){const n=await e.getToken();return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t.apiKey,"x-goog-firebase-installations-auth":`FIS ${n}`})}function x1({p256dh:t,auth:e,endpoint:n,vapidKey:s}){const a={web:{endpoint:n,auth:e,p256dh:t}};return s!==R1&&(a.web.applicationPubKey=s),a}/**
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
 */const yP=10080*60*1e3;async function vP(t){const e=await EP(t.swRegistration,t.vapidKey),n={vapidKey:t.vapidKey,swScope:t.swRegistration.scope,endpoint:e.endpoint,auth:Nn(e.getKey("auth")),p256dh:Nn(e.getKey("p256dh"))},s=await P1(t.firebaseDependencies);if(s){if(CP(s.subscriptionOptions,n))return Date.now()>=s.createTime+yP?kP(t,{token:s.token,createTime:Date.now(),subscriptionOptions:n}):s.token;try{await A1(t.firebaseDependencies,s.token)}catch(a){console.warn(a)}return C_(t.firebaseDependencies,n)}else return C_(t.firebaseDependencies,n)}async function wP(t){const e=await P1(t.firebaseDependencies);e&&(await A1(t.firebaseDependencies,e.token),await pP(t.firebaseDependencies));const n=await t.swRegistration.pushManager.getSubscription();return n?n.unsubscribe():!0}async function kP(t,e){try{const n=await _P(t.firebaseDependencies,e),s=Object.assign(Object.assign({},e),{token:n,createTime:Date.now()});return await Jh(t.firebaseDependencies,s),n}catch(n){throw n}}async function C_(t,e){const s={token:await gP(t,e),createTime:Date.now(),subscriptionOptions:e};return await Jh(t,s),s.token}async function EP(t,e){const n=await t.pushManager.getSubscription();return n||t.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:lP(e)})}function CP(t,e){const n=e.vapidKey===t.vapidKey,s=e.endpoint===t.endpoint,a=e.auth===t.auth,l=e.p256dh===t.p256dh;return n&&s&&a&&l}/**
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
 */function S_(t){const e={from:t.from,collapseKey:t.collapse_key,messageId:t.fcmMessageId};return SP(e,t),IP(e,t),TP(e,t),e}function SP(t,e){if(!e.notification)return;t.notification={};const n=e.notification.title;n&&(t.notification.title=n);const s=e.notification.body;s&&(t.notification.body=s);const a=e.notification.image;a&&(t.notification.image=a);const l=e.notification.icon;l&&(t.notification.icon=l)}function IP(t,e){e.data&&(t.data=e.data)}function TP(t,e){var n,s,a,l,c;if(!e.fcmOptions&&!(!((n=e.notification)===null||n===void 0)&&n.click_action))return;t.fcmOptions={};const f=(a=(s=e.fcmOptions)===null||s===void 0?void 0:s.link)!==null&&a!==void 0?a:(l=e.notification)===null||l===void 0?void 0:l.click_action;f&&(t.fcmOptions.link=f);const p=(c=e.fcmOptions)===null||c===void 0?void 0:c.analytics_label;p&&(t.fcmOptions.analyticsLabel=p)}/**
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
 */function RP(t){return typeof t=="object"&&!!t&&N1 in t}/**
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
 */function NP(t){if(!t||!t.options)throw ld("App Configuration Object");if(!t.name)throw ld("App Name");const e=["projectId","apiKey","appId","messagingSenderId"],{options:n}=t;for(const s of e)if(!n[s])throw ld(s);return{appName:t.name,projectId:n.projectId,apiKey:n.apiKey,appId:n.appId,senderId:n.messagingSenderId}}function ld(t){return it.create("missing-app-config-values",{valueName:t})}/**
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
 */class PP{constructor(e,n,s){this.deliveryMetricsExportedToBigQueryEnabled=!1,this.onBackgroundMessageHandler=null,this.onMessageHandler=null,this.logEvents=[],this.isLogServiceStarted=!1;const a=NP(e);this.firebaseDependencies={app:e,appConfig:a,installations:n,analyticsProvider:s}}_delete(){return Promise.resolve()}}/**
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
 */async function O1(t){try{t.swRegistration=await navigator.serviceWorker.register(nP,{scope:rP}),t.swRegistration.update().catch(()=>{}),await AP(t.swRegistration)}catch(e){throw it.create("failed-service-worker-registration",{browserErrorMessage:e==null?void 0:e.message})}}async function AP(t){return new Promise((e,n)=>{const s=setTimeout(()=>n(new Error(`Service worker not registered after ${w_} ms`)),w_),a=t.installing||t.waiting;t.active?(clearTimeout(s),e()):a?a.onstatechange=l=>{var c;((c=l.target)===null||c===void 0?void 0:c.state)==="activated"&&(a.onstatechange=null,clearTimeout(s),e())}:(clearTimeout(s),n(new Error("No incoming service worker found.")))})}/**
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
 */async function xP(t,e){if(!e&&!t.swRegistration&&await O1(t),!(!e&&t.swRegistration)){if(!(e instanceof ServiceWorkerRegistration))throw it.create("invalid-sw-registration");t.swRegistration=e}}/**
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
 */async function OP(t,e){e?t.vapidKey=e:t.vapidKey||(t.vapidKey=R1)}/**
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
 */async function M1(t,e){if(!navigator)throw it.create("only-available-in-window");if(Notification.permission==="default"&&await Notification.requestPermission(),Notification.permission!=="granted")throw it.create("permission-blocked");return await OP(t,e==null?void 0:e.vapidKey),await xP(t,e==null?void 0:e.serviceWorkerRegistration),vP(t)}/**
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
 */async function MP(t,e,n){const s=bP(e);(await t.firebaseDependencies.analyticsProvider.get()).logEvent(s,{message_id:n[N1],message_name:n[sP],message_time:n[oP],message_device_time:Math.floor(Date.now()/1e3)})}function bP(t){switch(t){case oo.NOTIFICATION_CLICKED:return"notification_open";case oo.PUSH_RECEIVED:return"notification_foreground";default:throw new Error}}/**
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
 */async function DP(t,e){const n=e.data;if(!n.isFirebaseMessaging)return;t.onMessageHandler&&n.messageType===oo.PUSH_RECEIVED&&(typeof t.onMessageHandler=="function"?t.onMessageHandler(S_(n)):t.onMessageHandler.next(S_(n)));const s=n.data;RP(s)&&s[aP]==="1"&&await MP(t,n.messageType,s)}const I_="@firebase/messaging",T_="0.12.22";/**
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
 */const LP=t=>{const e=new PP(t.getProvider("app").getImmediate(),t.getProvider("installations-internal").getImmediate(),t.getProvider("analytics-internal"));return navigator.serviceWorker.addEventListener("message",n=>DP(e,n)),e},FP=t=>{const e=t.getProvider("messaging").getImmediate();return{getToken:s=>M1(e,s)}};function UP(){rn(new kt("messaging",LP,"PUBLIC")),rn(new kt("messaging-internal",FP,"PRIVATE")),wt(I_,T_),wt(I_,T_,"esm2017")}/**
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
 */async function zP(){try{await B_()}catch{return!1}return typeof window<"u"&&z_()&&tk()&&"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window&&"fetch"in window&&ServiceWorkerRegistration.prototype.hasOwnProperty("showNotification")&&PushSubscription.prototype.hasOwnProperty("getKey")}/**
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
 */async function BP(t){if(!navigator)throw it.create("only-available-in-window");return t.swRegistration||await O1(t),wP(t)}/**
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
 */function m4(t=qd()){return zP().then(e=>{if(!e)throw it.create("unsupported-browser")},e=>{throw it.create("indexed-db-unsupported")}),$i(ce(t),"messaging").getImmediate()}async function g4(t,e){return t=ce(t),M1(t,e)}function _4(t){return t=ce(t),BP(t)}UP();export{JA as $,eA as A,sA as B,uA as C,NA as D,AA as E,xA as F,OA as G,MA as H,DA as I,bA as J,LA as K,FA as L,UA as M,zA as N,BA as O,VA as P,sr as Q,jA as R,HA as S,WA as T,$A as U,qA as V,KA as W,GA as X,QA as Y,YA as Z,XA as _,tA as a,XP as a$,ZA as a0,ex as a1,nx as a2,tx as a3,rx as a4,sx as a5,ix as a6,ox as a7,ax as a8,lx as a9,Mx as aA,bx as aB,Dx as aC,Lx as aD,Fx as aE,Ux as aF,zx as aG,Bx as aH,Vx as aI,jx as aJ,Hx as aK,Wx as aL,$x as aM,Kx as aN,qx as aO,Gx as aP,Qx as aQ,Yx as aR,Xx as aS,Jx as aT,Zx as aU,l4 as aV,p4 as aW,pR as aX,Fw as aY,VP as aZ,$P as a_,ux as aa,cx as ab,hx as ac,dx as ad,fx as ae,px as af,mx as ag,gx as ah,_x as ai,yx as aj,vx as ak,wx as al,kx as am,Ex as an,Cx as ao,Sx as ap,HP as aq,WP as ar,Ix as as,Tx as at,Rx as au,Nx as av,Ax as aw,Px as ax,Ox as ay,xx as az,nA as b,_4 as b0,kS as b1,tI as b2,R_ as b3,YP as b4,m4 as b5,f4 as b6,ZP as b7,g4 as b8,nI as b9,o4 as bA,GP as bB,rI as ba,KP as bb,u4 as bc,oE as bd,t4 as be,zP as bf,jP as bg,d4 as bh,QP as bi,s4 as bj,lv as bk,gS as bl,e4 as bm,xi as bn,av as bo,JP as bp,_S as bq,uI as br,Nh as bs,i4 as bt,n4 as bu,r4 as bv,c4 as bw,h4 as bx,a4 as by,wS as bz,rA as c,iA as d,oA as e,aA as f,lA as g,cA as h,dA as i,hA as j,fA as k,pA as l,mA as m,gA as n,_A as o,yA as p,wA as q,vA as r,kA as s,EA as t,SA as u,CA as v,IA as w,TA as x,RA as y,PA as z};
