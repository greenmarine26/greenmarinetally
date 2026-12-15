var pR=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};function Yg(t){return t&&t.__esModule&&Object.prototype.hasOwnProperty.call(t,"default")?t.default:t}var mc={exports:{}},_s={},gc={exports:{}},ee={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Cm;function W0(){if(Cm)return ee;Cm=1;var t=Symbol.for("react.element"),e=Symbol.for("react.portal"),r=Symbol.for("react.fragment"),s=Symbol.for("react.strict_mode"),a=Symbol.for("react.profiler"),u=Symbol.for("react.provider"),c=Symbol.for("react.context"),f=Symbol.for("react.forward_ref"),p=Symbol.for("react.suspense"),g=Symbol.for("react.memo"),y=Symbol.for("react.lazy"),v=Symbol.iterator;function w(C){return C===null||typeof C!="object"?null:(C=v&&C[v]||C["@@iterator"],typeof C=="function"?C:null)}var N={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},D=Object.assign,U={};function z(C,P,Y){this.props=C,this.context=P,this.refs=U,this.updater=Y||N}z.prototype.isReactComponent={},z.prototype.setState=function(C,P){if(typeof C!="object"&&typeof C!="function"&&C!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,C,P,"setState")},z.prototype.forceUpdate=function(C){this.updater.enqueueForceUpdate(this,C,"forceUpdate")};function he(){}he.prototype=z.prototype;function ue(C,P,Y){this.props=C,this.context=P,this.refs=U,this.updater=Y||N}var re=ue.prototype=new he;re.constructor=ue,D(re,z.prototype),re.isPureReactComponent=!0;var Z=Array.isArray,Ue=Object.prototype.hasOwnProperty,Ne={current:null},ze={key:!0,ref:!0,__self:!0,__source:!0};function He(C,P,Y){var ne,se={},oe=null,ye=null;if(P!=null)for(ne in P.ref!==void 0&&(ye=P.ref),P.key!==void 0&&(oe=""+P.key),P)Ue.call(P,ne)&&!ze.hasOwnProperty(ne)&&(se[ne]=P[ne]);var fe=arguments.length-2;if(fe===1)se.children=Y;else if(1<fe){for(var Se=Array(fe),Et=0;Et<fe;Et++)Se[Et]=arguments[Et+2];se.children=Se}if(C&&C.defaultProps)for(ne in fe=C.defaultProps,fe)se[ne]===void 0&&(se[ne]=fe[ne]);return{$$typeof:t,type:C,key:oe,ref:ye,props:se,_owner:Ne.current}}function At(C,P){return{$$typeof:t,type:C.type,key:P,ref:C.ref,props:C.props,_owner:C._owner}}function jt(C){return typeof C=="object"&&C!==null&&C.$$typeof===t}function ur(C){var P={"=":"=0",":":"=2"};return"$"+C.replace(/[=:]/g,function(Y){return P[Y]})}var rn=/\/+/g;function kt(C,P){return typeof C=="object"&&C!==null&&C.key!=null?ur(""+C.key):P.toString(36)}function Ht(C,P,Y,ne,se){var oe=typeof C;(oe==="undefined"||oe==="boolean")&&(C=null);var ye=!1;if(C===null)ye=!0;else switch(oe){case"string":case"number":ye=!0;break;case"object":switch(C.$$typeof){case t:case e:ye=!0}}if(ye)return ye=C,se=se(ye),C=ne===""?"."+kt(ye,0):ne,Z(se)?(Y="",C!=null&&(Y=C.replace(rn,"$&/")+"/"),Ht(se,P,Y,"",function(Et){return Et})):se!=null&&(jt(se)&&(se=At(se,Y+(!se.key||ye&&ye.key===se.key?"":(""+se.key).replace(rn,"$&/")+"/")+C)),P.push(se)),1;if(ye=0,ne=ne===""?".":ne+":",Z(C))for(var fe=0;fe<C.length;fe++){oe=C[fe];var Se=ne+kt(oe,fe);ye+=Ht(oe,P,Y,Se,se)}else if(Se=w(C),typeof Se=="function")for(C=Se.call(C),fe=0;!(oe=C.next()).done;)oe=oe.value,Se=ne+kt(oe,fe++),ye+=Ht(oe,P,Y,Se,se);else if(oe==="object")throw P=String(C),Error("Objects are not valid as a React child (found: "+(P==="[object Object]"?"object with keys {"+Object.keys(C).join(", ")+"}":P)+"). If you meant to render a collection of children, use an array instead.");return ye}function sn(C,P,Y){if(C==null)return C;var ne=[],se=0;return Ht(C,ne,"","",function(oe){return P.call(Y,oe,se++)}),ne}function ct(C){if(C._status===-1){var P=C._result;P=P(),P.then(function(Y){(C._status===0||C._status===-1)&&(C._status=1,C._result=Y)},function(Y){(C._status===0||C._status===-1)&&(C._status=2,C._result=Y)}),C._status===-1&&(C._status=0,C._result=P)}if(C._status===1)return C._result.default;throw C._result}var xe={current:null},L={transition:null},G={ReactCurrentDispatcher:xe,ReactCurrentBatchConfig:L,ReactCurrentOwner:Ne};function V(){throw Error("act(...) is not supported in production builds of React.")}return ee.Children={map:sn,forEach:function(C,P,Y){sn(C,function(){P.apply(this,arguments)},Y)},count:function(C){var P=0;return sn(C,function(){P++}),P},toArray:function(C){return sn(C,function(P){return P})||[]},only:function(C){if(!jt(C))throw Error("React.Children.only expected to receive a single React element child.");return C}},ee.Component=z,ee.Fragment=r,ee.Profiler=a,ee.PureComponent=ue,ee.StrictMode=s,ee.Suspense=p,ee.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=G,ee.act=V,ee.cloneElement=function(C,P,Y){if(C==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+C+".");var ne=D({},C.props),se=C.key,oe=C.ref,ye=C._owner;if(P!=null){if(P.ref!==void 0&&(oe=P.ref,ye=Ne.current),P.key!==void 0&&(se=""+P.key),C.type&&C.type.defaultProps)var fe=C.type.defaultProps;for(Se in P)Ue.call(P,Se)&&!ze.hasOwnProperty(Se)&&(ne[Se]=P[Se]===void 0&&fe!==void 0?fe[Se]:P[Se])}var Se=arguments.length-2;if(Se===1)ne.children=Y;else if(1<Se){fe=Array(Se);for(var Et=0;Et<Se;Et++)fe[Et]=arguments[Et+2];ne.children=fe}return{$$typeof:t,type:C.type,key:se,ref:oe,props:ne,_owner:ye}},ee.createContext=function(C){return C={$$typeof:c,_currentValue:C,_currentValue2:C,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},C.Provider={$$typeof:u,_context:C},C.Consumer=C},ee.createElement=He,ee.createFactory=function(C){var P=He.bind(null,C);return P.type=C,P},ee.createRef=function(){return{current:null}},ee.forwardRef=function(C){return{$$typeof:f,render:C}},ee.isValidElement=jt,ee.lazy=function(C){return{$$typeof:y,_payload:{_status:-1,_result:C},_init:ct}},ee.memo=function(C,P){return{$$typeof:g,type:C,compare:P===void 0?null:P}},ee.startTransition=function(C){var P=L.transition;L.transition={};try{C()}finally{L.transition=P}},ee.unstable_act=V,ee.useCallback=function(C,P){return xe.current.useCallback(C,P)},ee.useContext=function(C){return xe.current.useContext(C)},ee.useDebugValue=function(){},ee.useDeferredValue=function(C){return xe.current.useDeferredValue(C)},ee.useEffect=function(C,P){return xe.current.useEffect(C,P)},ee.useId=function(){return xe.current.useId()},ee.useImperativeHandle=function(C,P,Y){return xe.current.useImperativeHandle(C,P,Y)},ee.useInsertionEffect=function(C,P){return xe.current.useInsertionEffect(C,P)},ee.useLayoutEffect=function(C,P){return xe.current.useLayoutEffect(C,P)},ee.useMemo=function(C,P){return xe.current.useMemo(C,P)},ee.useReducer=function(C,P,Y){return xe.current.useReducer(C,P,Y)},ee.useRef=function(C){return xe.current.useRef(C)},ee.useState=function(C){return xe.current.useState(C)},ee.useSyncExternalStore=function(C,P,Y){return xe.current.useSyncExternalStore(C,P,Y)},ee.useTransition=function(){return xe.current.useTransition()},ee.version="18.3.1",ee}var Sm;function vd(){return Sm||(Sm=1,gc.exports=W0()),gc.exports}/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Tm;function $0(){if(Tm)return _s;Tm=1;var t=vd(),e=Symbol.for("react.element"),r=Symbol.for("react.fragment"),s=Object.prototype.hasOwnProperty,a=t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,u={key:!0,ref:!0,__self:!0,__source:!0};function c(f,p,g){var y,v={},w=null,N=null;g!==void 0&&(w=""+g),p.key!==void 0&&(w=""+p.key),p.ref!==void 0&&(N=p.ref);for(y in p)s.call(p,y)&&!u.hasOwnProperty(y)&&(v[y]=p[y]);if(f&&f.defaultProps)for(y in p=f.defaultProps,p)v[y]===void 0&&(v[y]=p[y]);return{$$typeof:e,type:f,key:w,ref:N,props:v,_owner:a.current}}return _s.Fragment=r,_s.jsx=c,_s.jsxs=c,_s}var Im;function q0(){return Im||(Im=1,mc.exports=$0()),mc.exports}var mR=q0(),gi=vd();const gR=Yg(gi);var ga={},_c={exports:{}},gt={},yc={exports:{}},vc={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Nm;function K0(){return Nm||(Nm=1,(function(t){function e(L,G){var V=L.length;L.push(G);e:for(;0<V;){var C=V-1>>>1,P=L[C];if(0<a(P,G))L[C]=G,L[V]=P,V=C;else break e}}function r(L){return L.length===0?null:L[0]}function s(L){if(L.length===0)return null;var G=L[0],V=L.pop();if(V!==G){L[0]=V;e:for(var C=0,P=L.length,Y=P>>>1;C<Y;){var ne=2*(C+1)-1,se=L[ne],oe=ne+1,ye=L[oe];if(0>a(se,V))oe<P&&0>a(ye,se)?(L[C]=ye,L[oe]=V,C=oe):(L[C]=se,L[ne]=V,C=ne);else if(oe<P&&0>a(ye,V))L[C]=ye,L[oe]=V,C=oe;else break e}}return G}function a(L,G){var V=L.sortIndex-G.sortIndex;return V!==0?V:L.id-G.id}if(typeof performance=="object"&&typeof performance.now=="function"){var u=performance;t.unstable_now=function(){return u.now()}}else{var c=Date,f=c.now();t.unstable_now=function(){return c.now()-f}}var p=[],g=[],y=1,v=null,w=3,N=!1,D=!1,U=!1,z=typeof setTimeout=="function"?setTimeout:null,he=typeof clearTimeout=="function"?clearTimeout:null,ue=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function re(L){for(var G=r(g);G!==null;){if(G.callback===null)s(g);else if(G.startTime<=L)s(g),G.sortIndex=G.expirationTime,e(p,G);else break;G=r(g)}}function Z(L){if(U=!1,re(L),!D)if(r(p)!==null)D=!0,ct(Ue);else{var G=r(g);G!==null&&xe(Z,G.startTime-L)}}function Ue(L,G){D=!1,U&&(U=!1,he(He),He=-1),N=!0;var V=w;try{for(re(G),v=r(p);v!==null&&(!(v.expirationTime>G)||L&&!ur());){var C=v.callback;if(typeof C=="function"){v.callback=null,w=v.priorityLevel;var P=C(v.expirationTime<=G);G=t.unstable_now(),typeof P=="function"?v.callback=P:v===r(p)&&s(p),re(G)}else s(p);v=r(p)}if(v!==null)var Y=!0;else{var ne=r(g);ne!==null&&xe(Z,ne.startTime-G),Y=!1}return Y}finally{v=null,w=V,N=!1}}var Ne=!1,ze=null,He=-1,At=5,jt=-1;function ur(){return!(t.unstable_now()-jt<At)}function rn(){if(ze!==null){var L=t.unstable_now();jt=L;var G=!0;try{G=ze(!0,L)}finally{G?kt():(Ne=!1,ze=null)}}else Ne=!1}var kt;if(typeof ue=="function")kt=function(){ue(rn)};else if(typeof MessageChannel<"u"){var Ht=new MessageChannel,sn=Ht.port2;Ht.port1.onmessage=rn,kt=function(){sn.postMessage(null)}}else kt=function(){z(rn,0)};function ct(L){ze=L,Ne||(Ne=!0,kt())}function xe(L,G){He=z(function(){L(t.unstable_now())},G)}t.unstable_IdlePriority=5,t.unstable_ImmediatePriority=1,t.unstable_LowPriority=4,t.unstable_NormalPriority=3,t.unstable_Profiling=null,t.unstable_UserBlockingPriority=2,t.unstable_cancelCallback=function(L){L.callback=null},t.unstable_continueExecution=function(){D||N||(D=!0,ct(Ue))},t.unstable_forceFrameRate=function(L){0>L||125<L?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):At=0<L?Math.floor(1e3/L):5},t.unstable_getCurrentPriorityLevel=function(){return w},t.unstable_getFirstCallbackNode=function(){return r(p)},t.unstable_next=function(L){switch(w){case 1:case 2:case 3:var G=3;break;default:G=w}var V=w;w=G;try{return L()}finally{w=V}},t.unstable_pauseExecution=function(){},t.unstable_requestPaint=function(){},t.unstable_runWithPriority=function(L,G){switch(L){case 1:case 2:case 3:case 4:case 5:break;default:L=3}var V=w;w=L;try{return G()}finally{w=V}},t.unstable_scheduleCallback=function(L,G,V){var C=t.unstable_now();switch(typeof V=="object"&&V!==null?(V=V.delay,V=typeof V=="number"&&0<V?C+V:C):V=C,L){case 1:var P=-1;break;case 2:P=250;break;case 5:P=1073741823;break;case 4:P=1e4;break;default:P=5e3}return P=V+P,L={id:y++,callback:G,priorityLevel:L,startTime:V,expirationTime:P,sortIndex:-1},V>C?(L.sortIndex=V,e(g,L),r(p)===null&&L===r(g)&&(U?(he(He),He=-1):U=!0,xe(Z,V-C))):(L.sortIndex=P,e(p,L),D||N||(D=!0,ct(Ue))),L},t.unstable_shouldYield=ur,t.unstable_wrapCallback=function(L){var G=w;return function(){var V=w;w=G;try{return L.apply(this,arguments)}finally{w=V}}}})(vc)),vc}var Rm;function G0(){return Rm||(Rm=1,yc.exports=K0()),yc.exports}/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Pm;function Q0(){if(Pm)return gt;Pm=1;var t=vd(),e=G0();function r(n){for(var i="https://reactjs.org/docs/error-decoder.html?invariant="+n,o=1;o<arguments.length;o++)i+="&args[]="+encodeURIComponent(arguments[o]);return"Minified React error #"+n+"; visit "+i+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var s=new Set,a={};function u(n,i){c(n,i),c(n+"Capture",i)}function c(n,i){for(a[n]=i,n=0;n<i.length;n++)s.add(i[n])}var f=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),p=Object.prototype.hasOwnProperty,g=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,y={},v={};function w(n){return p.call(v,n)?!0:p.call(y,n)?!1:g.test(n)?v[n]=!0:(y[n]=!0,!1)}function N(n,i,o,l){if(o!==null&&o.type===0)return!1;switch(typeof i){case"function":case"symbol":return!0;case"boolean":return l?!1:o!==null?!o.acceptsBooleans:(n=n.toLowerCase().slice(0,5),n!=="data-"&&n!=="aria-");default:return!1}}function D(n,i,o,l){if(i===null||typeof i>"u"||N(n,i,o,l))return!0;if(l)return!1;if(o!==null)switch(o.type){case 3:return!i;case 4:return i===!1;case 5:return isNaN(i);case 6:return isNaN(i)||1>i}return!1}function U(n,i,o,l,d,h,m){this.acceptsBooleans=i===2||i===3||i===4,this.attributeName=l,this.attributeNamespace=d,this.mustUseProperty=o,this.propertyName=n,this.type=i,this.sanitizeURL=h,this.removeEmptyString=m}var z={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(n){z[n]=new U(n,0,!1,n,null,!1,!1)}),[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(n){var i=n[0];z[i]=new U(i,1,!1,n[1],null,!1,!1)}),["contentEditable","draggable","spellCheck","value"].forEach(function(n){z[n]=new U(n,2,!1,n.toLowerCase(),null,!1,!1)}),["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(n){z[n]=new U(n,2,!1,n,null,!1,!1)}),"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(n){z[n]=new U(n,3,!1,n.toLowerCase(),null,!1,!1)}),["checked","multiple","muted","selected"].forEach(function(n){z[n]=new U(n,3,!0,n,null,!1,!1)}),["capture","download"].forEach(function(n){z[n]=new U(n,4,!1,n,null,!1,!1)}),["cols","rows","size","span"].forEach(function(n){z[n]=new U(n,6,!1,n,null,!1,!1)}),["rowSpan","start"].forEach(function(n){z[n]=new U(n,5,!1,n.toLowerCase(),null,!1,!1)});var he=/[\-:]([a-z])/g;function ue(n){return n[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(n){var i=n.replace(he,ue);z[i]=new U(i,1,!1,n,null,!1,!1)}),"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(n){var i=n.replace(he,ue);z[i]=new U(i,1,!1,n,"http://www.w3.org/1999/xlink",!1,!1)}),["xml:base","xml:lang","xml:space"].forEach(function(n){var i=n.replace(he,ue);z[i]=new U(i,1,!1,n,"http://www.w3.org/XML/1998/namespace",!1,!1)}),["tabIndex","crossOrigin"].forEach(function(n){z[n]=new U(n,1,!1,n.toLowerCase(),null,!1,!1)}),z.xlinkHref=new U("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1),["src","href","action","formAction"].forEach(function(n){z[n]=new U(n,1,!1,n.toLowerCase(),null,!0,!0)});function re(n,i,o,l){var d=z.hasOwnProperty(i)?z[i]:null;(d!==null?d.type!==0:l||!(2<i.length)||i[0]!=="o"&&i[0]!=="O"||i[1]!=="n"&&i[1]!=="N")&&(D(i,o,d,l)&&(o=null),l||d===null?w(i)&&(o===null?n.removeAttribute(i):n.setAttribute(i,""+o)):d.mustUseProperty?n[d.propertyName]=o===null?d.type===3?!1:"":o:(i=d.attributeName,l=d.attributeNamespace,o===null?n.removeAttribute(i):(d=d.type,o=d===3||d===4&&o===!0?"":""+o,l?n.setAttributeNS(l,i,o):n.setAttribute(i,o))))}var Z=t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,Ue=Symbol.for("react.element"),Ne=Symbol.for("react.portal"),ze=Symbol.for("react.fragment"),He=Symbol.for("react.strict_mode"),At=Symbol.for("react.profiler"),jt=Symbol.for("react.provider"),ur=Symbol.for("react.context"),rn=Symbol.for("react.forward_ref"),kt=Symbol.for("react.suspense"),Ht=Symbol.for("react.suspense_list"),sn=Symbol.for("react.memo"),ct=Symbol.for("react.lazy"),xe=Symbol.for("react.offscreen"),L=Symbol.iterator;function G(n){return n===null||typeof n!="object"?null:(n=L&&n[L]||n["@@iterator"],typeof n=="function"?n:null)}var V=Object.assign,C;function P(n){if(C===void 0)try{throw Error()}catch(o){var i=o.stack.trim().match(/\n( *(at )?)/);C=i&&i[1]||""}return`
`+C+n}var Y=!1;function ne(n,i){if(!n||Y)return"";Y=!0;var o=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(i)if(i=function(){throw Error()},Object.defineProperty(i.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(i,[])}catch(I){var l=I}Reflect.construct(n,[],i)}else{try{i.call()}catch(I){l=I}n.call(i.prototype)}else{try{throw Error()}catch(I){l=I}n()}}catch(I){if(I&&l&&typeof I.stack=="string"){for(var d=I.stack.split(`
`),h=l.stack.split(`
`),m=d.length-1,_=h.length-1;1<=m&&0<=_&&d[m]!==h[_];)_--;for(;1<=m&&0<=_;m--,_--)if(d[m]!==h[_]){if(m!==1||_!==1)do if(m--,_--,0>_||d[m]!==h[_]){var k=`
`+d[m].replace(" at new "," at ");return n.displayName&&k.includes("<anonymous>")&&(k=k.replace("<anonymous>",n.displayName)),k}while(1<=m&&0<=_);break}}}finally{Y=!1,Error.prepareStackTrace=o}return(n=n?n.displayName||n.name:"")?P(n):""}function se(n){switch(n.tag){case 5:return P(n.type);case 16:return P("Lazy");case 13:return P("Suspense");case 19:return P("SuspenseList");case 0:case 2:case 15:return n=ne(n.type,!1),n;case 11:return n=ne(n.type.render,!1),n;case 1:return n=ne(n.type,!0),n;default:return""}}function oe(n){if(n==null)return null;if(typeof n=="function")return n.displayName||n.name||null;if(typeof n=="string")return n;switch(n){case ze:return"Fragment";case Ne:return"Portal";case At:return"Profiler";case He:return"StrictMode";case kt:return"Suspense";case Ht:return"SuspenseList"}if(typeof n=="object")switch(n.$$typeof){case ur:return(n.displayName||"Context")+".Consumer";case jt:return(n._context.displayName||"Context")+".Provider";case rn:var i=n.render;return n=n.displayName,n||(n=i.displayName||i.name||"",n=n!==""?"ForwardRef("+n+")":"ForwardRef"),n;case sn:return i=n.displayName||null,i!==null?i:oe(n.type)||"Memo";case ct:i=n._payload,n=n._init;try{return oe(n(i))}catch{}}return null}function ye(n){var i=n.type;switch(n.tag){case 24:return"Cache";case 9:return(i.displayName||"Context")+".Consumer";case 10:return(i._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return n=i.render,n=n.displayName||n.name||"",i.displayName||(n!==""?"ForwardRef("+n+")":"ForwardRef");case 7:return"Fragment";case 5:return i;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return oe(i);case 8:return i===He?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof i=="function")return i.displayName||i.name||null;if(typeof i=="string")return i}return null}function fe(n){switch(typeof n){case"boolean":case"number":case"string":case"undefined":return n;case"object":return n;default:return""}}function Se(n){var i=n.type;return(n=n.nodeName)&&n.toLowerCase()==="input"&&(i==="checkbox"||i==="radio")}function Et(n){var i=Se(n)?"checked":"value",o=Object.getOwnPropertyDescriptor(n.constructor.prototype,i),l=""+n[i];if(!n.hasOwnProperty(i)&&typeof o<"u"&&typeof o.get=="function"&&typeof o.set=="function"){var d=o.get,h=o.set;return Object.defineProperty(n,i,{configurable:!0,get:function(){return d.call(this)},set:function(m){l=""+m,h.call(this,m)}}),Object.defineProperty(n,i,{enumerable:o.enumerable}),{getValue:function(){return l},setValue:function(m){l=""+m},stopTracking:function(){n._valueTracker=null,delete n[i]}}}}function so(n){n._valueTracker||(n._valueTracker=Et(n))}function Rh(n){if(!n)return!1;var i=n._valueTracker;if(!i)return!0;var o=i.getValue(),l="";return n&&(l=Se(n)?n.checked?"true":"false":n.value),n=l,n!==o?(i.setValue(n),!0):!1}function oo(n){if(n=n||(typeof document<"u"?document:void 0),typeof n>"u")return null;try{return n.activeElement||n.body}catch{return n.body}}function El(n,i){var o=i.checked;return V({},i,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:o??n._wrapperState.initialChecked})}function Ph(n,i){var o=i.defaultValue==null?"":i.defaultValue,l=i.checked!=null?i.checked:i.defaultChecked;o=fe(i.value!=null?i.value:o),n._wrapperState={initialChecked:l,initialValue:o,controlled:i.type==="checkbox"||i.type==="radio"?i.checked!=null:i.value!=null}}function Ah(n,i){i=i.checked,i!=null&&re(n,"checked",i,!1)}function Cl(n,i){Ah(n,i);var o=fe(i.value),l=i.type;if(o!=null)l==="number"?(o===0&&n.value===""||n.value!=o)&&(n.value=""+o):n.value!==""+o&&(n.value=""+o);else if(l==="submit"||l==="reset"){n.removeAttribute("value");return}i.hasOwnProperty("value")?Sl(n,i.type,o):i.hasOwnProperty("defaultValue")&&Sl(n,i.type,fe(i.defaultValue)),i.checked==null&&i.defaultChecked!=null&&(n.defaultChecked=!!i.defaultChecked)}function xh(n,i,o){if(i.hasOwnProperty("value")||i.hasOwnProperty("defaultValue")){var l=i.type;if(!(l!=="submit"&&l!=="reset"||i.value!==void 0&&i.value!==null))return;i=""+n._wrapperState.initialValue,o||i===n.value||(n.value=i),n.defaultValue=i}o=n.name,o!==""&&(n.name=""),n.defaultChecked=!!n._wrapperState.initialChecked,o!==""&&(n.name=o)}function Sl(n,i,o){(i!=="number"||oo(n.ownerDocument)!==n)&&(o==null?n.defaultValue=""+n._wrapperState.initialValue:n.defaultValue!==""+o&&(n.defaultValue=""+o))}var Oi=Array.isArray;function Wr(n,i,o,l){if(n=n.options,i){i={};for(var d=0;d<o.length;d++)i["$"+o[d]]=!0;for(o=0;o<n.length;o++)d=i.hasOwnProperty("$"+n[o].value),n[o].selected!==d&&(n[o].selected=d),d&&l&&(n[o].defaultSelected=!0)}else{for(o=""+fe(o),i=null,d=0;d<n.length;d++){if(n[d].value===o){n[d].selected=!0,l&&(n[d].defaultSelected=!0);return}i!==null||n[d].disabled||(i=n[d])}i!==null&&(i.selected=!0)}}function Tl(n,i){if(i.dangerouslySetInnerHTML!=null)throw Error(r(91));return V({},i,{value:void 0,defaultValue:void 0,children:""+n._wrapperState.initialValue})}function Oh(n,i){var o=i.value;if(o==null){if(o=i.children,i=i.defaultValue,o!=null){if(i!=null)throw Error(r(92));if(Oi(o)){if(1<o.length)throw Error(r(93));o=o[0]}i=o}i==null&&(i=""),o=i}n._wrapperState={initialValue:fe(o)}}function Mh(n,i){var o=fe(i.value),l=fe(i.defaultValue);o!=null&&(o=""+o,o!==n.value&&(n.value=o),i.defaultValue==null&&n.defaultValue!==o&&(n.defaultValue=o)),l!=null&&(n.defaultValue=""+l)}function bh(n){var i=n.textContent;i===n._wrapperState.initialValue&&i!==""&&i!==null&&(n.value=i)}function Dh(n){switch(n){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function Il(n,i){return n==null||n==="http://www.w3.org/1999/xhtml"?Dh(i):n==="http://www.w3.org/2000/svg"&&i==="foreignObject"?"http://www.w3.org/1999/xhtml":n}var ao,Lh=(function(n){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(i,o,l,d){MSApp.execUnsafeLocalFunction(function(){return n(i,o,l,d)})}:n})(function(n,i){if(n.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in n)n.innerHTML=i;else{for(ao=ao||document.createElement("div"),ao.innerHTML="<svg>"+i.valueOf().toString()+"</svg>",i=ao.firstChild;n.firstChild;)n.removeChild(n.firstChild);for(;i.firstChild;)n.appendChild(i.firstChild)}});function Mi(n,i){if(i){var o=n.firstChild;if(o&&o===n.lastChild&&o.nodeType===3){o.nodeValue=i;return}}n.textContent=i}var bi={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},Gv=["Webkit","ms","Moz","O"];Object.keys(bi).forEach(function(n){Gv.forEach(function(i){i=i+n.charAt(0).toUpperCase()+n.substring(1),bi[i]=bi[n]})});function Fh(n,i,o){return i==null||typeof i=="boolean"||i===""?"":o||typeof i!="number"||i===0||bi.hasOwnProperty(n)&&bi[n]?(""+i).trim():i+"px"}function Uh(n,i){n=n.style;for(var o in i)if(i.hasOwnProperty(o)){var l=o.indexOf("--")===0,d=Fh(o,i[o],l);o==="float"&&(o="cssFloat"),l?n.setProperty(o,d):n[o]=d}}var Qv=V({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function Nl(n,i){if(i){if(Qv[n]&&(i.children!=null||i.dangerouslySetInnerHTML!=null))throw Error(r(137,n));if(i.dangerouslySetInnerHTML!=null){if(i.children!=null)throw Error(r(60));if(typeof i.dangerouslySetInnerHTML!="object"||!("__html"in i.dangerouslySetInnerHTML))throw Error(r(61))}if(i.style!=null&&typeof i.style!="object")throw Error(r(62))}}function Rl(n,i){if(n.indexOf("-")===-1)return typeof i.is=="string";switch(n){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Pl=null;function Al(n){return n=n.target||n.srcElement||window,n.correspondingUseElement&&(n=n.correspondingUseElement),n.nodeType===3?n.parentNode:n}var xl=null,$r=null,qr=null;function zh(n){if(n=ns(n)){if(typeof xl!="function")throw Error(r(280));var i=n.stateNode;i&&(i=xo(i),xl(n.stateNode,n.type,i))}}function Bh(n){$r?qr?qr.push(n):qr=[n]:$r=n}function Vh(){if($r){var n=$r,i=qr;if(qr=$r=null,zh(n),i)for(n=0;n<i.length;n++)zh(i[n])}}function jh(n,i){return n(i)}function Hh(){}var Ol=!1;function Wh(n,i,o){if(Ol)return n(i,o);Ol=!0;try{return jh(n,i,o)}finally{Ol=!1,($r!==null||qr!==null)&&(Hh(),Vh())}}function Di(n,i){var o=n.stateNode;if(o===null)return null;var l=xo(o);if(l===null)return null;o=l[i];e:switch(i){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(l=!l.disabled)||(n=n.type,l=!(n==="button"||n==="input"||n==="select"||n==="textarea")),n=!l;break e;default:n=!1}if(n)return null;if(o&&typeof o!="function")throw Error(r(231,i,typeof o));return o}var Ml=!1;if(f)try{var Li={};Object.defineProperty(Li,"passive",{get:function(){Ml=!0}}),window.addEventListener("test",Li,Li),window.removeEventListener("test",Li,Li)}catch{Ml=!1}function Yv(n,i,o,l,d,h,m,_,k){var I=Array.prototype.slice.call(arguments,3);try{i.apply(o,I)}catch(A){this.onError(A)}}var Fi=!1,lo=null,uo=!1,bl=null,Xv={onError:function(n){Fi=!0,lo=n}};function Jv(n,i,o,l,d,h,m,_,k){Fi=!1,lo=null,Yv.apply(Xv,arguments)}function Zv(n,i,o,l,d,h,m,_,k){if(Jv.apply(this,arguments),Fi){if(Fi){var I=lo;Fi=!1,lo=null}else throw Error(r(198));uo||(uo=!0,bl=I)}}function cr(n){var i=n,o=n;if(n.alternate)for(;i.return;)i=i.return;else{n=i;do i=n,(i.flags&4098)!==0&&(o=i.return),n=i.return;while(n)}return i.tag===3?o:null}function $h(n){if(n.tag===13){var i=n.memoizedState;if(i===null&&(n=n.alternate,n!==null&&(i=n.memoizedState)),i!==null)return i.dehydrated}return null}function qh(n){if(cr(n)!==n)throw Error(r(188))}function e1(n){var i=n.alternate;if(!i){if(i=cr(n),i===null)throw Error(r(188));return i!==n?null:n}for(var o=n,l=i;;){var d=o.return;if(d===null)break;var h=d.alternate;if(h===null){if(l=d.return,l!==null){o=l;continue}break}if(d.child===h.child){for(h=d.child;h;){if(h===o)return qh(d),n;if(h===l)return qh(d),i;h=h.sibling}throw Error(r(188))}if(o.return!==l.return)o=d,l=h;else{for(var m=!1,_=d.child;_;){if(_===o){m=!0,o=d,l=h;break}if(_===l){m=!0,l=d,o=h;break}_=_.sibling}if(!m){for(_=h.child;_;){if(_===o){m=!0,o=h,l=d;break}if(_===l){m=!0,l=h,o=d;break}_=_.sibling}if(!m)throw Error(r(189))}}if(o.alternate!==l)throw Error(r(190))}if(o.tag!==3)throw Error(r(188));return o.stateNode.current===o?n:i}function Kh(n){return n=e1(n),n!==null?Gh(n):null}function Gh(n){if(n.tag===5||n.tag===6)return n;for(n=n.child;n!==null;){var i=Gh(n);if(i!==null)return i;n=n.sibling}return null}var Qh=e.unstable_scheduleCallback,Yh=e.unstable_cancelCallback,t1=e.unstable_shouldYield,n1=e.unstable_requestPaint,De=e.unstable_now,r1=e.unstable_getCurrentPriorityLevel,Dl=e.unstable_ImmediatePriority,Xh=e.unstable_UserBlockingPriority,co=e.unstable_NormalPriority,i1=e.unstable_LowPriority,Jh=e.unstable_IdlePriority,ho=null,on=null;function s1(n){if(on&&typeof on.onCommitFiberRoot=="function")try{on.onCommitFiberRoot(ho,n,void 0,(n.current.flags&128)===128)}catch{}}var Wt=Math.clz32?Math.clz32:l1,o1=Math.log,a1=Math.LN2;function l1(n){return n>>>=0,n===0?32:31-(o1(n)/a1|0)|0}var fo=64,po=4194304;function Ui(n){switch(n&-n){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return n&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return n}}function mo(n,i){var o=n.pendingLanes;if(o===0)return 0;var l=0,d=n.suspendedLanes,h=n.pingedLanes,m=o&268435455;if(m!==0){var _=m&~d;_!==0?l=Ui(_):(h&=m,h!==0&&(l=Ui(h)))}else m=o&~d,m!==0?l=Ui(m):h!==0&&(l=Ui(h));if(l===0)return 0;if(i!==0&&i!==l&&(i&d)===0&&(d=l&-l,h=i&-i,d>=h||d===16&&(h&4194240)!==0))return i;if((l&4)!==0&&(l|=o&16),i=n.entangledLanes,i!==0)for(n=n.entanglements,i&=l;0<i;)o=31-Wt(i),d=1<<o,l|=n[o],i&=~d;return l}function u1(n,i){switch(n){case 1:case 2:case 4:return i+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return i+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function c1(n,i){for(var o=n.suspendedLanes,l=n.pingedLanes,d=n.expirationTimes,h=n.pendingLanes;0<h;){var m=31-Wt(h),_=1<<m,k=d[m];k===-1?((_&o)===0||(_&l)!==0)&&(d[m]=u1(_,i)):k<=i&&(n.expiredLanes|=_),h&=~_}}function Ll(n){return n=n.pendingLanes&-1073741825,n!==0?n:n&1073741824?1073741824:0}function Zh(){var n=fo;return fo<<=1,(fo&4194240)===0&&(fo=64),n}function Fl(n){for(var i=[],o=0;31>o;o++)i.push(n);return i}function zi(n,i,o){n.pendingLanes|=i,i!==536870912&&(n.suspendedLanes=0,n.pingedLanes=0),n=n.eventTimes,i=31-Wt(i),n[i]=o}function d1(n,i){var o=n.pendingLanes&~i;n.pendingLanes=i,n.suspendedLanes=0,n.pingedLanes=0,n.expiredLanes&=i,n.mutableReadLanes&=i,n.entangledLanes&=i,i=n.entanglements;var l=n.eventTimes;for(n=n.expirationTimes;0<o;){var d=31-Wt(o),h=1<<d;i[d]=0,l[d]=-1,n[d]=-1,o&=~h}}function Ul(n,i){var o=n.entangledLanes|=i;for(n=n.entanglements;o;){var l=31-Wt(o),d=1<<l;d&i|n[l]&i&&(n[l]|=i),o&=~d}}var pe=0;function ef(n){return n&=-n,1<n?4<n?(n&268435455)!==0?16:536870912:4:1}var tf,zl,nf,rf,sf,Bl=!1,go=[],An=null,xn=null,On=null,Bi=new Map,Vi=new Map,Mn=[],h1="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function of(n,i){switch(n){case"focusin":case"focusout":An=null;break;case"dragenter":case"dragleave":xn=null;break;case"mouseover":case"mouseout":On=null;break;case"pointerover":case"pointerout":Bi.delete(i.pointerId);break;case"gotpointercapture":case"lostpointercapture":Vi.delete(i.pointerId)}}function ji(n,i,o,l,d,h){return n===null||n.nativeEvent!==h?(n={blockedOn:i,domEventName:o,eventSystemFlags:l,nativeEvent:h,targetContainers:[d]},i!==null&&(i=ns(i),i!==null&&zl(i)),n):(n.eventSystemFlags|=l,i=n.targetContainers,d!==null&&i.indexOf(d)===-1&&i.push(d),n)}function f1(n,i,o,l,d){switch(i){case"focusin":return An=ji(An,n,i,o,l,d),!0;case"dragenter":return xn=ji(xn,n,i,o,l,d),!0;case"mouseover":return On=ji(On,n,i,o,l,d),!0;case"pointerover":var h=d.pointerId;return Bi.set(h,ji(Bi.get(h)||null,n,i,o,l,d)),!0;case"gotpointercapture":return h=d.pointerId,Vi.set(h,ji(Vi.get(h)||null,n,i,o,l,d)),!0}return!1}function af(n){var i=dr(n.target);if(i!==null){var o=cr(i);if(o!==null){if(i=o.tag,i===13){if(i=$h(o),i!==null){n.blockedOn=i,sf(n.priority,function(){nf(o)});return}}else if(i===3&&o.stateNode.current.memoizedState.isDehydrated){n.blockedOn=o.tag===3?o.stateNode.containerInfo:null;return}}}n.blockedOn=null}function _o(n){if(n.blockedOn!==null)return!1;for(var i=n.targetContainers;0<i.length;){var o=jl(n.domEventName,n.eventSystemFlags,i[0],n.nativeEvent);if(o===null){o=n.nativeEvent;var l=new o.constructor(o.type,o);Pl=l,o.target.dispatchEvent(l),Pl=null}else return i=ns(o),i!==null&&zl(i),n.blockedOn=o,!1;i.shift()}return!0}function lf(n,i,o){_o(n)&&o.delete(i)}function p1(){Bl=!1,An!==null&&_o(An)&&(An=null),xn!==null&&_o(xn)&&(xn=null),On!==null&&_o(On)&&(On=null),Bi.forEach(lf),Vi.forEach(lf)}function Hi(n,i){n.blockedOn===i&&(n.blockedOn=null,Bl||(Bl=!0,e.unstable_scheduleCallback(e.unstable_NormalPriority,p1)))}function Wi(n){function i(d){return Hi(d,n)}if(0<go.length){Hi(go[0],n);for(var o=1;o<go.length;o++){var l=go[o];l.blockedOn===n&&(l.blockedOn=null)}}for(An!==null&&Hi(An,n),xn!==null&&Hi(xn,n),On!==null&&Hi(On,n),Bi.forEach(i),Vi.forEach(i),o=0;o<Mn.length;o++)l=Mn[o],l.blockedOn===n&&(l.blockedOn=null);for(;0<Mn.length&&(o=Mn[0],o.blockedOn===null);)af(o),o.blockedOn===null&&Mn.shift()}var Kr=Z.ReactCurrentBatchConfig,yo=!0;function m1(n,i,o,l){var d=pe,h=Kr.transition;Kr.transition=null;try{pe=1,Vl(n,i,o,l)}finally{pe=d,Kr.transition=h}}function g1(n,i,o,l){var d=pe,h=Kr.transition;Kr.transition=null;try{pe=4,Vl(n,i,o,l)}finally{pe=d,Kr.transition=h}}function Vl(n,i,o,l){if(yo){var d=jl(n,i,o,l);if(d===null)su(n,i,l,vo,o),of(n,l);else if(f1(d,n,i,o,l))l.stopPropagation();else if(of(n,l),i&4&&-1<h1.indexOf(n)){for(;d!==null;){var h=ns(d);if(h!==null&&tf(h),h=jl(n,i,o,l),h===null&&su(n,i,l,vo,o),h===d)break;d=h}d!==null&&l.stopPropagation()}else su(n,i,l,null,o)}}var vo=null;function jl(n,i,o,l){if(vo=null,n=Al(l),n=dr(n),n!==null)if(i=cr(n),i===null)n=null;else if(o=i.tag,o===13){if(n=$h(i),n!==null)return n;n=null}else if(o===3){if(i.stateNode.current.memoizedState.isDehydrated)return i.tag===3?i.stateNode.containerInfo:null;n=null}else i!==n&&(n=null);return vo=n,null}function uf(n){switch(n){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(r1()){case Dl:return 1;case Xh:return 4;case co:case i1:return 16;case Jh:return 536870912;default:return 16}default:return 16}}var bn=null,Hl=null,wo=null;function cf(){if(wo)return wo;var n,i=Hl,o=i.length,l,d="value"in bn?bn.value:bn.textContent,h=d.length;for(n=0;n<o&&i[n]===d[n];n++);var m=o-n;for(l=1;l<=m&&i[o-l]===d[h-l];l++);return wo=d.slice(n,1<l?1-l:void 0)}function ko(n){var i=n.keyCode;return"charCode"in n?(n=n.charCode,n===0&&i===13&&(n=13)):n=i,n===10&&(n=13),32<=n||n===13?n:0}function Eo(){return!0}function df(){return!1}function Ct(n){function i(o,l,d,h,m){this._reactName=o,this._targetInst=d,this.type=l,this.nativeEvent=h,this.target=m,this.currentTarget=null;for(var _ in n)n.hasOwnProperty(_)&&(o=n[_],this[_]=o?o(h):h[_]);return this.isDefaultPrevented=(h.defaultPrevented!=null?h.defaultPrevented:h.returnValue===!1)?Eo:df,this.isPropagationStopped=df,this}return V(i.prototype,{preventDefault:function(){this.defaultPrevented=!0;var o=this.nativeEvent;o&&(o.preventDefault?o.preventDefault():typeof o.returnValue!="unknown"&&(o.returnValue=!1),this.isDefaultPrevented=Eo)},stopPropagation:function(){var o=this.nativeEvent;o&&(o.stopPropagation?o.stopPropagation():typeof o.cancelBubble!="unknown"&&(o.cancelBubble=!0),this.isPropagationStopped=Eo)},persist:function(){},isPersistent:Eo}),i}var Gr={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(n){return n.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Wl=Ct(Gr),$i=V({},Gr,{view:0,detail:0}),_1=Ct($i),$l,ql,qi,Co=V({},$i,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Gl,button:0,buttons:0,relatedTarget:function(n){return n.relatedTarget===void 0?n.fromElement===n.srcElement?n.toElement:n.fromElement:n.relatedTarget},movementX:function(n){return"movementX"in n?n.movementX:(n!==qi&&(qi&&n.type==="mousemove"?($l=n.screenX-qi.screenX,ql=n.screenY-qi.screenY):ql=$l=0,qi=n),$l)},movementY:function(n){return"movementY"in n?n.movementY:ql}}),hf=Ct(Co),y1=V({},Co,{dataTransfer:0}),v1=Ct(y1),w1=V({},$i,{relatedTarget:0}),Kl=Ct(w1),k1=V({},Gr,{animationName:0,elapsedTime:0,pseudoElement:0}),E1=Ct(k1),C1=V({},Gr,{clipboardData:function(n){return"clipboardData"in n?n.clipboardData:window.clipboardData}}),S1=Ct(C1),T1=V({},Gr,{data:0}),ff=Ct(T1),I1={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},N1={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},R1={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function P1(n){var i=this.nativeEvent;return i.getModifierState?i.getModifierState(n):(n=R1[n])?!!i[n]:!1}function Gl(){return P1}var A1=V({},$i,{key:function(n){if(n.key){var i=I1[n.key]||n.key;if(i!=="Unidentified")return i}return n.type==="keypress"?(n=ko(n),n===13?"Enter":String.fromCharCode(n)):n.type==="keydown"||n.type==="keyup"?N1[n.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Gl,charCode:function(n){return n.type==="keypress"?ko(n):0},keyCode:function(n){return n.type==="keydown"||n.type==="keyup"?n.keyCode:0},which:function(n){return n.type==="keypress"?ko(n):n.type==="keydown"||n.type==="keyup"?n.keyCode:0}}),x1=Ct(A1),O1=V({},Co,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),pf=Ct(O1),M1=V({},$i,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Gl}),b1=Ct(M1),D1=V({},Gr,{propertyName:0,elapsedTime:0,pseudoElement:0}),L1=Ct(D1),F1=V({},Co,{deltaX:function(n){return"deltaX"in n?n.deltaX:"wheelDeltaX"in n?-n.wheelDeltaX:0},deltaY:function(n){return"deltaY"in n?n.deltaY:"wheelDeltaY"in n?-n.wheelDeltaY:"wheelDelta"in n?-n.wheelDelta:0},deltaZ:0,deltaMode:0}),U1=Ct(F1),z1=[9,13,27,32],Ql=f&&"CompositionEvent"in window,Ki=null;f&&"documentMode"in document&&(Ki=document.documentMode);var B1=f&&"TextEvent"in window&&!Ki,mf=f&&(!Ql||Ki&&8<Ki&&11>=Ki),gf=" ",_f=!1;function yf(n,i){switch(n){case"keyup":return z1.indexOf(i.keyCode)!==-1;case"keydown":return i.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function vf(n){return n=n.detail,typeof n=="object"&&"data"in n?n.data:null}var Qr=!1;function V1(n,i){switch(n){case"compositionend":return vf(i);case"keypress":return i.which!==32?null:(_f=!0,gf);case"textInput":return n=i.data,n===gf&&_f?null:n;default:return null}}function j1(n,i){if(Qr)return n==="compositionend"||!Ql&&yf(n,i)?(n=cf(),wo=Hl=bn=null,Qr=!1,n):null;switch(n){case"paste":return null;case"keypress":if(!(i.ctrlKey||i.altKey||i.metaKey)||i.ctrlKey&&i.altKey){if(i.char&&1<i.char.length)return i.char;if(i.which)return String.fromCharCode(i.which)}return null;case"compositionend":return mf&&i.locale!=="ko"?null:i.data;default:return null}}var H1={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function wf(n){var i=n&&n.nodeName&&n.nodeName.toLowerCase();return i==="input"?!!H1[n.type]:i==="textarea"}function kf(n,i,o,l){Bh(l),i=Ro(i,"onChange"),0<i.length&&(o=new Wl("onChange","change",null,o,l),n.push({event:o,listeners:i}))}var Gi=null,Qi=null;function W1(n){zf(n,0)}function So(n){var i=ei(n);if(Rh(i))return n}function $1(n,i){if(n==="change")return i}var Ef=!1;if(f){var Yl;if(f){var Xl="oninput"in document;if(!Xl){var Cf=document.createElement("div");Cf.setAttribute("oninput","return;"),Xl=typeof Cf.oninput=="function"}Yl=Xl}else Yl=!1;Ef=Yl&&(!document.documentMode||9<document.documentMode)}function Sf(){Gi&&(Gi.detachEvent("onpropertychange",Tf),Qi=Gi=null)}function Tf(n){if(n.propertyName==="value"&&So(Qi)){var i=[];kf(i,Qi,n,Al(n)),Wh(W1,i)}}function q1(n,i,o){n==="focusin"?(Sf(),Gi=i,Qi=o,Gi.attachEvent("onpropertychange",Tf)):n==="focusout"&&Sf()}function K1(n){if(n==="selectionchange"||n==="keyup"||n==="keydown")return So(Qi)}function G1(n,i){if(n==="click")return So(i)}function Q1(n,i){if(n==="input"||n==="change")return So(i)}function Y1(n,i){return n===i&&(n!==0||1/n===1/i)||n!==n&&i!==i}var $t=typeof Object.is=="function"?Object.is:Y1;function Yi(n,i){if($t(n,i))return!0;if(typeof n!="object"||n===null||typeof i!="object"||i===null)return!1;var o=Object.keys(n),l=Object.keys(i);if(o.length!==l.length)return!1;for(l=0;l<o.length;l++){var d=o[l];if(!p.call(i,d)||!$t(n[d],i[d]))return!1}return!0}function If(n){for(;n&&n.firstChild;)n=n.firstChild;return n}function Nf(n,i){var o=If(n);n=0;for(var l;o;){if(o.nodeType===3){if(l=n+o.textContent.length,n<=i&&l>=i)return{node:o,offset:i-n};n=l}e:{for(;o;){if(o.nextSibling){o=o.nextSibling;break e}o=o.parentNode}o=void 0}o=If(o)}}function Rf(n,i){return n&&i?n===i?!0:n&&n.nodeType===3?!1:i&&i.nodeType===3?Rf(n,i.parentNode):"contains"in n?n.contains(i):n.compareDocumentPosition?!!(n.compareDocumentPosition(i)&16):!1:!1}function Pf(){for(var n=window,i=oo();i instanceof n.HTMLIFrameElement;){try{var o=typeof i.contentWindow.location.href=="string"}catch{o=!1}if(o)n=i.contentWindow;else break;i=oo(n.document)}return i}function Jl(n){var i=n&&n.nodeName&&n.nodeName.toLowerCase();return i&&(i==="input"&&(n.type==="text"||n.type==="search"||n.type==="tel"||n.type==="url"||n.type==="password")||i==="textarea"||n.contentEditable==="true")}function X1(n){var i=Pf(),o=n.focusedElem,l=n.selectionRange;if(i!==o&&o&&o.ownerDocument&&Rf(o.ownerDocument.documentElement,o)){if(l!==null&&Jl(o)){if(i=l.start,n=l.end,n===void 0&&(n=i),"selectionStart"in o)o.selectionStart=i,o.selectionEnd=Math.min(n,o.value.length);else if(n=(i=o.ownerDocument||document)&&i.defaultView||window,n.getSelection){n=n.getSelection();var d=o.textContent.length,h=Math.min(l.start,d);l=l.end===void 0?h:Math.min(l.end,d),!n.extend&&h>l&&(d=l,l=h,h=d),d=Nf(o,h);var m=Nf(o,l);d&&m&&(n.rangeCount!==1||n.anchorNode!==d.node||n.anchorOffset!==d.offset||n.focusNode!==m.node||n.focusOffset!==m.offset)&&(i=i.createRange(),i.setStart(d.node,d.offset),n.removeAllRanges(),h>l?(n.addRange(i),n.extend(m.node,m.offset)):(i.setEnd(m.node,m.offset),n.addRange(i)))}}for(i=[],n=o;n=n.parentNode;)n.nodeType===1&&i.push({element:n,left:n.scrollLeft,top:n.scrollTop});for(typeof o.focus=="function"&&o.focus(),o=0;o<i.length;o++)n=i[o],n.element.scrollLeft=n.left,n.element.scrollTop=n.top}}var J1=f&&"documentMode"in document&&11>=document.documentMode,Yr=null,Zl=null,Xi=null,eu=!1;function Af(n,i,o){var l=o.window===o?o.document:o.nodeType===9?o:o.ownerDocument;eu||Yr==null||Yr!==oo(l)||(l=Yr,"selectionStart"in l&&Jl(l)?l={start:l.selectionStart,end:l.selectionEnd}:(l=(l.ownerDocument&&l.ownerDocument.defaultView||window).getSelection(),l={anchorNode:l.anchorNode,anchorOffset:l.anchorOffset,focusNode:l.focusNode,focusOffset:l.focusOffset}),Xi&&Yi(Xi,l)||(Xi=l,l=Ro(Zl,"onSelect"),0<l.length&&(i=new Wl("onSelect","select",null,i,o),n.push({event:i,listeners:l}),i.target=Yr)))}function To(n,i){var o={};return o[n.toLowerCase()]=i.toLowerCase(),o["Webkit"+n]="webkit"+i,o["Moz"+n]="moz"+i,o}var Xr={animationend:To("Animation","AnimationEnd"),animationiteration:To("Animation","AnimationIteration"),animationstart:To("Animation","AnimationStart"),transitionend:To("Transition","TransitionEnd")},tu={},xf={};f&&(xf=document.createElement("div").style,"AnimationEvent"in window||(delete Xr.animationend.animation,delete Xr.animationiteration.animation,delete Xr.animationstart.animation),"TransitionEvent"in window||delete Xr.transitionend.transition);function Io(n){if(tu[n])return tu[n];if(!Xr[n])return n;var i=Xr[n],o;for(o in i)if(i.hasOwnProperty(o)&&o in xf)return tu[n]=i[o];return n}var Of=Io("animationend"),Mf=Io("animationiteration"),bf=Io("animationstart"),Df=Io("transitionend"),Lf=new Map,Ff="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function Dn(n,i){Lf.set(n,i),u(i,[n])}for(var nu=0;nu<Ff.length;nu++){var ru=Ff[nu],Z1=ru.toLowerCase(),e0=ru[0].toUpperCase()+ru.slice(1);Dn(Z1,"on"+e0)}Dn(Of,"onAnimationEnd"),Dn(Mf,"onAnimationIteration"),Dn(bf,"onAnimationStart"),Dn("dblclick","onDoubleClick"),Dn("focusin","onFocus"),Dn("focusout","onBlur"),Dn(Df,"onTransitionEnd"),c("onMouseEnter",["mouseout","mouseover"]),c("onMouseLeave",["mouseout","mouseover"]),c("onPointerEnter",["pointerout","pointerover"]),c("onPointerLeave",["pointerout","pointerover"]),u("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),u("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),u("onBeforeInput",["compositionend","keypress","textInput","paste"]),u("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),u("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),u("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Ji="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),t0=new Set("cancel close invalid load scroll toggle".split(" ").concat(Ji));function Uf(n,i,o){var l=n.type||"unknown-event";n.currentTarget=o,Zv(l,i,void 0,n),n.currentTarget=null}function zf(n,i){i=(i&4)!==0;for(var o=0;o<n.length;o++){var l=n[o],d=l.event;l=l.listeners;e:{var h=void 0;if(i)for(var m=l.length-1;0<=m;m--){var _=l[m],k=_.instance,I=_.currentTarget;if(_=_.listener,k!==h&&d.isPropagationStopped())break e;Uf(d,_,I),h=k}else for(m=0;m<l.length;m++){if(_=l[m],k=_.instance,I=_.currentTarget,_=_.listener,k!==h&&d.isPropagationStopped())break e;Uf(d,_,I),h=k}}}if(uo)throw n=bl,uo=!1,bl=null,n}function Ee(n,i){var o=i[du];o===void 0&&(o=i[du]=new Set);var l=n+"__bubble";o.has(l)||(Bf(i,n,2,!1),o.add(l))}function iu(n,i,o){var l=0;i&&(l|=4),Bf(o,n,l,i)}var No="_reactListening"+Math.random().toString(36).slice(2);function Zi(n){if(!n[No]){n[No]=!0,s.forEach(function(o){o!=="selectionchange"&&(t0.has(o)||iu(o,!1,n),iu(o,!0,n))});var i=n.nodeType===9?n:n.ownerDocument;i===null||i[No]||(i[No]=!0,iu("selectionchange",!1,i))}}function Bf(n,i,o,l){switch(uf(i)){case 1:var d=m1;break;case 4:d=g1;break;default:d=Vl}o=d.bind(null,i,o,n),d=void 0,!Ml||i!=="touchstart"&&i!=="touchmove"&&i!=="wheel"||(d=!0),l?d!==void 0?n.addEventListener(i,o,{capture:!0,passive:d}):n.addEventListener(i,o,!0):d!==void 0?n.addEventListener(i,o,{passive:d}):n.addEventListener(i,o,!1)}function su(n,i,o,l,d){var h=l;if((i&1)===0&&(i&2)===0&&l!==null)e:for(;;){if(l===null)return;var m=l.tag;if(m===3||m===4){var _=l.stateNode.containerInfo;if(_===d||_.nodeType===8&&_.parentNode===d)break;if(m===4)for(m=l.return;m!==null;){var k=m.tag;if((k===3||k===4)&&(k=m.stateNode.containerInfo,k===d||k.nodeType===8&&k.parentNode===d))return;m=m.return}for(;_!==null;){if(m=dr(_),m===null)return;if(k=m.tag,k===5||k===6){l=h=m;continue e}_=_.parentNode}}l=l.return}Wh(function(){var I=h,A=Al(o),O=[];e:{var R=Lf.get(n);if(R!==void 0){var F=Wl,j=n;switch(n){case"keypress":if(ko(o)===0)break e;case"keydown":case"keyup":F=x1;break;case"focusin":j="focus",F=Kl;break;case"focusout":j="blur",F=Kl;break;case"beforeblur":case"afterblur":F=Kl;break;case"click":if(o.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":F=hf;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":F=v1;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":F=b1;break;case Of:case Mf:case bf:F=E1;break;case Df:F=L1;break;case"scroll":F=_1;break;case"wheel":F=U1;break;case"copy":case"cut":case"paste":F=S1;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":F=pf}var H=(i&4)!==0,Le=!H&&n==="scroll",S=H?R!==null?R+"Capture":null:R;H=[];for(var E=I,T;E!==null;){T=E;var b=T.stateNode;if(T.tag===5&&b!==null&&(T=b,S!==null&&(b=Di(E,S),b!=null&&H.push(es(E,b,T)))),Le)break;E=E.return}0<H.length&&(R=new F(R,j,null,o,A),O.push({event:R,listeners:H}))}}if((i&7)===0){e:{if(R=n==="mouseover"||n==="pointerover",F=n==="mouseout"||n==="pointerout",R&&o!==Pl&&(j=o.relatedTarget||o.fromElement)&&(dr(j)||j[mn]))break e;if((F||R)&&(R=A.window===A?A:(R=A.ownerDocument)?R.defaultView||R.parentWindow:window,F?(j=o.relatedTarget||o.toElement,F=I,j=j?dr(j):null,j!==null&&(Le=cr(j),j!==Le||j.tag!==5&&j.tag!==6)&&(j=null)):(F=null,j=I),F!==j)){if(H=hf,b="onMouseLeave",S="onMouseEnter",E="mouse",(n==="pointerout"||n==="pointerover")&&(H=pf,b="onPointerLeave",S="onPointerEnter",E="pointer"),Le=F==null?R:ei(F),T=j==null?R:ei(j),R=new H(b,E+"leave",F,o,A),R.target=Le,R.relatedTarget=T,b=null,dr(A)===I&&(H=new H(S,E+"enter",j,o,A),H.target=T,H.relatedTarget=Le,b=H),Le=b,F&&j)t:{for(H=F,S=j,E=0,T=H;T;T=Jr(T))E++;for(T=0,b=S;b;b=Jr(b))T++;for(;0<E-T;)H=Jr(H),E--;for(;0<T-E;)S=Jr(S),T--;for(;E--;){if(H===S||S!==null&&H===S.alternate)break t;H=Jr(H),S=Jr(S)}H=null}else H=null;F!==null&&Vf(O,R,F,H,!1),j!==null&&Le!==null&&Vf(O,Le,j,H,!0)}}e:{if(R=I?ei(I):window,F=R.nodeName&&R.nodeName.toLowerCase(),F==="select"||F==="input"&&R.type==="file")var W=$1;else if(wf(R))if(Ef)W=Q1;else{W=K1;var $=q1}else(F=R.nodeName)&&F.toLowerCase()==="input"&&(R.type==="checkbox"||R.type==="radio")&&(W=G1);if(W&&(W=W(n,I))){kf(O,W,o,A);break e}$&&$(n,R,I),n==="focusout"&&($=R._wrapperState)&&$.controlled&&R.type==="number"&&Sl(R,"number",R.value)}switch($=I?ei(I):window,n){case"focusin":(wf($)||$.contentEditable==="true")&&(Yr=$,Zl=I,Xi=null);break;case"focusout":Xi=Zl=Yr=null;break;case"mousedown":eu=!0;break;case"contextmenu":case"mouseup":case"dragend":eu=!1,Af(O,o,A);break;case"selectionchange":if(J1)break;case"keydown":case"keyup":Af(O,o,A)}var q;if(Ql)e:{switch(n){case"compositionstart":var Q="onCompositionStart";break e;case"compositionend":Q="onCompositionEnd";break e;case"compositionupdate":Q="onCompositionUpdate";break e}Q=void 0}else Qr?yf(n,o)&&(Q="onCompositionEnd"):n==="keydown"&&o.keyCode===229&&(Q="onCompositionStart");Q&&(mf&&o.locale!=="ko"&&(Qr||Q!=="onCompositionStart"?Q==="onCompositionEnd"&&Qr&&(q=cf()):(bn=A,Hl="value"in bn?bn.value:bn.textContent,Qr=!0)),$=Ro(I,Q),0<$.length&&(Q=new ff(Q,n,null,o,A),O.push({event:Q,listeners:$}),q?Q.data=q:(q=vf(o),q!==null&&(Q.data=q)))),(q=B1?V1(n,o):j1(n,o))&&(I=Ro(I,"onBeforeInput"),0<I.length&&(A=new ff("onBeforeInput","beforeinput",null,o,A),O.push({event:A,listeners:I}),A.data=q))}zf(O,i)})}function es(n,i,o){return{instance:n,listener:i,currentTarget:o}}function Ro(n,i){for(var o=i+"Capture",l=[];n!==null;){var d=n,h=d.stateNode;d.tag===5&&h!==null&&(d=h,h=Di(n,o),h!=null&&l.unshift(es(n,h,d)),h=Di(n,i),h!=null&&l.push(es(n,h,d))),n=n.return}return l}function Jr(n){if(n===null)return null;do n=n.return;while(n&&n.tag!==5);return n||null}function Vf(n,i,o,l,d){for(var h=i._reactName,m=[];o!==null&&o!==l;){var _=o,k=_.alternate,I=_.stateNode;if(k!==null&&k===l)break;_.tag===5&&I!==null&&(_=I,d?(k=Di(o,h),k!=null&&m.unshift(es(o,k,_))):d||(k=Di(o,h),k!=null&&m.push(es(o,k,_)))),o=o.return}m.length!==0&&n.push({event:i,listeners:m})}var n0=/\r\n?/g,r0=/\u0000|\uFFFD/g;function jf(n){return(typeof n=="string"?n:""+n).replace(n0,`
`).replace(r0,"")}function Po(n,i,o){if(i=jf(i),jf(n)!==i&&o)throw Error(r(425))}function Ao(){}var ou=null,au=null;function lu(n,i){return n==="textarea"||n==="noscript"||typeof i.children=="string"||typeof i.children=="number"||typeof i.dangerouslySetInnerHTML=="object"&&i.dangerouslySetInnerHTML!==null&&i.dangerouslySetInnerHTML.__html!=null}var uu=typeof setTimeout=="function"?setTimeout:void 0,i0=typeof clearTimeout=="function"?clearTimeout:void 0,Hf=typeof Promise=="function"?Promise:void 0,s0=typeof queueMicrotask=="function"?queueMicrotask:typeof Hf<"u"?function(n){return Hf.resolve(null).then(n).catch(o0)}:uu;function o0(n){setTimeout(function(){throw n})}function cu(n,i){var o=i,l=0;do{var d=o.nextSibling;if(n.removeChild(o),d&&d.nodeType===8)if(o=d.data,o==="/$"){if(l===0){n.removeChild(d),Wi(i);return}l--}else o!=="$"&&o!=="$?"&&o!=="$!"||l++;o=d}while(o);Wi(i)}function Ln(n){for(;n!=null;n=n.nextSibling){var i=n.nodeType;if(i===1||i===3)break;if(i===8){if(i=n.data,i==="$"||i==="$!"||i==="$?")break;if(i==="/$")return null}}return n}function Wf(n){n=n.previousSibling;for(var i=0;n;){if(n.nodeType===8){var o=n.data;if(o==="$"||o==="$!"||o==="$?"){if(i===0)return n;i--}else o==="/$"&&i++}n=n.previousSibling}return null}var Zr=Math.random().toString(36).slice(2),an="__reactFiber$"+Zr,ts="__reactProps$"+Zr,mn="__reactContainer$"+Zr,du="__reactEvents$"+Zr,a0="__reactListeners$"+Zr,l0="__reactHandles$"+Zr;function dr(n){var i=n[an];if(i)return i;for(var o=n.parentNode;o;){if(i=o[mn]||o[an]){if(o=i.alternate,i.child!==null||o!==null&&o.child!==null)for(n=Wf(n);n!==null;){if(o=n[an])return o;n=Wf(n)}return i}n=o,o=n.parentNode}return null}function ns(n){return n=n[an]||n[mn],!n||n.tag!==5&&n.tag!==6&&n.tag!==13&&n.tag!==3?null:n}function ei(n){if(n.tag===5||n.tag===6)return n.stateNode;throw Error(r(33))}function xo(n){return n[ts]||null}var hu=[],ti=-1;function Fn(n){return{current:n}}function Ce(n){0>ti||(n.current=hu[ti],hu[ti]=null,ti--)}function ve(n,i){ti++,hu[ti]=n.current,n.current=i}var Un={},Ze=Fn(Un),dt=Fn(!1),hr=Un;function ni(n,i){var o=n.type.contextTypes;if(!o)return Un;var l=n.stateNode;if(l&&l.__reactInternalMemoizedUnmaskedChildContext===i)return l.__reactInternalMemoizedMaskedChildContext;var d={},h;for(h in o)d[h]=i[h];return l&&(n=n.stateNode,n.__reactInternalMemoizedUnmaskedChildContext=i,n.__reactInternalMemoizedMaskedChildContext=d),d}function ht(n){return n=n.childContextTypes,n!=null}function Oo(){Ce(dt),Ce(Ze)}function $f(n,i,o){if(Ze.current!==Un)throw Error(r(168));ve(Ze,i),ve(dt,o)}function qf(n,i,o){var l=n.stateNode;if(i=i.childContextTypes,typeof l.getChildContext!="function")return o;l=l.getChildContext();for(var d in l)if(!(d in i))throw Error(r(108,ye(n)||"Unknown",d));return V({},o,l)}function Mo(n){return n=(n=n.stateNode)&&n.__reactInternalMemoizedMergedChildContext||Un,hr=Ze.current,ve(Ze,n),ve(dt,dt.current),!0}function Kf(n,i,o){var l=n.stateNode;if(!l)throw Error(r(169));o?(n=qf(n,i,hr),l.__reactInternalMemoizedMergedChildContext=n,Ce(dt),Ce(Ze),ve(Ze,n)):Ce(dt),ve(dt,o)}var gn=null,bo=!1,fu=!1;function Gf(n){gn===null?gn=[n]:gn.push(n)}function u0(n){bo=!0,Gf(n)}function zn(){if(!fu&&gn!==null){fu=!0;var n=0,i=pe;try{var o=gn;for(pe=1;n<o.length;n++){var l=o[n];do l=l(!0);while(l!==null)}gn=null,bo=!1}catch(d){throw gn!==null&&(gn=gn.slice(n+1)),Qh(Dl,zn),d}finally{pe=i,fu=!1}}return null}var ri=[],ii=0,Do=null,Lo=0,xt=[],Ot=0,fr=null,_n=1,yn="";function pr(n,i){ri[ii++]=Lo,ri[ii++]=Do,Do=n,Lo=i}function Qf(n,i,o){xt[Ot++]=_n,xt[Ot++]=yn,xt[Ot++]=fr,fr=n;var l=_n;n=yn;var d=32-Wt(l)-1;l&=~(1<<d),o+=1;var h=32-Wt(i)+d;if(30<h){var m=d-d%5;h=(l&(1<<m)-1).toString(32),l>>=m,d-=m,_n=1<<32-Wt(i)+d|o<<d|l,yn=h+n}else _n=1<<h|o<<d|l,yn=n}function pu(n){n.return!==null&&(pr(n,1),Qf(n,1,0))}function mu(n){for(;n===Do;)Do=ri[--ii],ri[ii]=null,Lo=ri[--ii],ri[ii]=null;for(;n===fr;)fr=xt[--Ot],xt[Ot]=null,yn=xt[--Ot],xt[Ot]=null,_n=xt[--Ot],xt[Ot]=null}var St=null,Tt=null,Te=!1,qt=null;function Yf(n,i){var o=Lt(5,null,null,0);o.elementType="DELETED",o.stateNode=i,o.return=n,i=n.deletions,i===null?(n.deletions=[o],n.flags|=16):i.push(o)}function Xf(n,i){switch(n.tag){case 5:var o=n.type;return i=i.nodeType!==1||o.toLowerCase()!==i.nodeName.toLowerCase()?null:i,i!==null?(n.stateNode=i,St=n,Tt=Ln(i.firstChild),!0):!1;case 6:return i=n.pendingProps===""||i.nodeType!==3?null:i,i!==null?(n.stateNode=i,St=n,Tt=null,!0):!1;case 13:return i=i.nodeType!==8?null:i,i!==null?(o=fr!==null?{id:_n,overflow:yn}:null,n.memoizedState={dehydrated:i,treeContext:o,retryLane:1073741824},o=Lt(18,null,null,0),o.stateNode=i,o.return=n,n.child=o,St=n,Tt=null,!0):!1;default:return!1}}function gu(n){return(n.mode&1)!==0&&(n.flags&128)===0}function _u(n){if(Te){var i=Tt;if(i){var o=i;if(!Xf(n,i)){if(gu(n))throw Error(r(418));i=Ln(o.nextSibling);var l=St;i&&Xf(n,i)?Yf(l,o):(n.flags=n.flags&-4097|2,Te=!1,St=n)}}else{if(gu(n))throw Error(r(418));n.flags=n.flags&-4097|2,Te=!1,St=n}}}function Jf(n){for(n=n.return;n!==null&&n.tag!==5&&n.tag!==3&&n.tag!==13;)n=n.return;St=n}function Fo(n){if(n!==St)return!1;if(!Te)return Jf(n),Te=!0,!1;var i;if((i=n.tag!==3)&&!(i=n.tag!==5)&&(i=n.type,i=i!=="head"&&i!=="body"&&!lu(n.type,n.memoizedProps)),i&&(i=Tt)){if(gu(n))throw Zf(),Error(r(418));for(;i;)Yf(n,i),i=Ln(i.nextSibling)}if(Jf(n),n.tag===13){if(n=n.memoizedState,n=n!==null?n.dehydrated:null,!n)throw Error(r(317));e:{for(n=n.nextSibling,i=0;n;){if(n.nodeType===8){var o=n.data;if(o==="/$"){if(i===0){Tt=Ln(n.nextSibling);break e}i--}else o!=="$"&&o!=="$!"&&o!=="$?"||i++}n=n.nextSibling}Tt=null}}else Tt=St?Ln(n.stateNode.nextSibling):null;return!0}function Zf(){for(var n=Tt;n;)n=Ln(n.nextSibling)}function si(){Tt=St=null,Te=!1}function yu(n){qt===null?qt=[n]:qt.push(n)}var c0=Z.ReactCurrentBatchConfig;function rs(n,i,o){if(n=o.ref,n!==null&&typeof n!="function"&&typeof n!="object"){if(o._owner){if(o=o._owner,o){if(o.tag!==1)throw Error(r(309));var l=o.stateNode}if(!l)throw Error(r(147,n));var d=l,h=""+n;return i!==null&&i.ref!==null&&typeof i.ref=="function"&&i.ref._stringRef===h?i.ref:(i=function(m){var _=d.refs;m===null?delete _[h]:_[h]=m},i._stringRef=h,i)}if(typeof n!="string")throw Error(r(284));if(!o._owner)throw Error(r(290,n))}return n}function Uo(n,i){throw n=Object.prototype.toString.call(i),Error(r(31,n==="[object Object]"?"object with keys {"+Object.keys(i).join(", ")+"}":n))}function ep(n){var i=n._init;return i(n._payload)}function tp(n){function i(S,E){if(n){var T=S.deletions;T===null?(S.deletions=[E],S.flags|=16):T.push(E)}}function o(S,E){if(!n)return null;for(;E!==null;)i(S,E),E=E.sibling;return null}function l(S,E){for(S=new Map;E!==null;)E.key!==null?S.set(E.key,E):S.set(E.index,E),E=E.sibling;return S}function d(S,E){return S=Kn(S,E),S.index=0,S.sibling=null,S}function h(S,E,T){return S.index=T,n?(T=S.alternate,T!==null?(T=T.index,T<E?(S.flags|=2,E):T):(S.flags|=2,E)):(S.flags|=1048576,E)}function m(S){return n&&S.alternate===null&&(S.flags|=2),S}function _(S,E,T,b){return E===null||E.tag!==6?(E=uc(T,S.mode,b),E.return=S,E):(E=d(E,T),E.return=S,E)}function k(S,E,T,b){var W=T.type;return W===ze?A(S,E,T.props.children,b,T.key):E!==null&&(E.elementType===W||typeof W=="object"&&W!==null&&W.$$typeof===ct&&ep(W)===E.type)?(b=d(E,T.props),b.ref=rs(S,E,T),b.return=S,b):(b=la(T.type,T.key,T.props,null,S.mode,b),b.ref=rs(S,E,T),b.return=S,b)}function I(S,E,T,b){return E===null||E.tag!==4||E.stateNode.containerInfo!==T.containerInfo||E.stateNode.implementation!==T.implementation?(E=cc(T,S.mode,b),E.return=S,E):(E=d(E,T.children||[]),E.return=S,E)}function A(S,E,T,b,W){return E===null||E.tag!==7?(E=Er(T,S.mode,b,W),E.return=S,E):(E=d(E,T),E.return=S,E)}function O(S,E,T){if(typeof E=="string"&&E!==""||typeof E=="number")return E=uc(""+E,S.mode,T),E.return=S,E;if(typeof E=="object"&&E!==null){switch(E.$$typeof){case Ue:return T=la(E.type,E.key,E.props,null,S.mode,T),T.ref=rs(S,null,E),T.return=S,T;case Ne:return E=cc(E,S.mode,T),E.return=S,E;case ct:var b=E._init;return O(S,b(E._payload),T)}if(Oi(E)||G(E))return E=Er(E,S.mode,T,null),E.return=S,E;Uo(S,E)}return null}function R(S,E,T,b){var W=E!==null?E.key:null;if(typeof T=="string"&&T!==""||typeof T=="number")return W!==null?null:_(S,E,""+T,b);if(typeof T=="object"&&T!==null){switch(T.$$typeof){case Ue:return T.key===W?k(S,E,T,b):null;case Ne:return T.key===W?I(S,E,T,b):null;case ct:return W=T._init,R(S,E,W(T._payload),b)}if(Oi(T)||G(T))return W!==null?null:A(S,E,T,b,null);Uo(S,T)}return null}function F(S,E,T,b,W){if(typeof b=="string"&&b!==""||typeof b=="number")return S=S.get(T)||null,_(E,S,""+b,W);if(typeof b=="object"&&b!==null){switch(b.$$typeof){case Ue:return S=S.get(b.key===null?T:b.key)||null,k(E,S,b,W);case Ne:return S=S.get(b.key===null?T:b.key)||null,I(E,S,b,W);case ct:var $=b._init;return F(S,E,T,$(b._payload),W)}if(Oi(b)||G(b))return S=S.get(T)||null,A(E,S,b,W,null);Uo(E,b)}return null}function j(S,E,T,b){for(var W=null,$=null,q=E,Q=E=0,qe=null;q!==null&&Q<T.length;Q++){q.index>Q?(qe=q,q=null):qe=q.sibling;var ae=R(S,q,T[Q],b);if(ae===null){q===null&&(q=qe);break}n&&q&&ae.alternate===null&&i(S,q),E=h(ae,E,Q),$===null?W=ae:$.sibling=ae,$=ae,q=qe}if(Q===T.length)return o(S,q),Te&&pr(S,Q),W;if(q===null){for(;Q<T.length;Q++)q=O(S,T[Q],b),q!==null&&(E=h(q,E,Q),$===null?W=q:$.sibling=q,$=q);return Te&&pr(S,Q),W}for(q=l(S,q);Q<T.length;Q++)qe=F(q,S,Q,T[Q],b),qe!==null&&(n&&qe.alternate!==null&&q.delete(qe.key===null?Q:qe.key),E=h(qe,E,Q),$===null?W=qe:$.sibling=qe,$=qe);return n&&q.forEach(function(Gn){return i(S,Gn)}),Te&&pr(S,Q),W}function H(S,E,T,b){var W=G(T);if(typeof W!="function")throw Error(r(150));if(T=W.call(T),T==null)throw Error(r(151));for(var $=W=null,q=E,Q=E=0,qe=null,ae=T.next();q!==null&&!ae.done;Q++,ae=T.next()){q.index>Q?(qe=q,q=null):qe=q.sibling;var Gn=R(S,q,ae.value,b);if(Gn===null){q===null&&(q=qe);break}n&&q&&Gn.alternate===null&&i(S,q),E=h(Gn,E,Q),$===null?W=Gn:$.sibling=Gn,$=Gn,q=qe}if(ae.done)return o(S,q),Te&&pr(S,Q),W;if(q===null){for(;!ae.done;Q++,ae=T.next())ae=O(S,ae.value,b),ae!==null&&(E=h(ae,E,Q),$===null?W=ae:$.sibling=ae,$=ae);return Te&&pr(S,Q),W}for(q=l(S,q);!ae.done;Q++,ae=T.next())ae=F(q,S,Q,ae.value,b),ae!==null&&(n&&ae.alternate!==null&&q.delete(ae.key===null?Q:ae.key),E=h(ae,E,Q),$===null?W=ae:$.sibling=ae,$=ae);return n&&q.forEach(function(H0){return i(S,H0)}),Te&&pr(S,Q),W}function Le(S,E,T,b){if(typeof T=="object"&&T!==null&&T.type===ze&&T.key===null&&(T=T.props.children),typeof T=="object"&&T!==null){switch(T.$$typeof){case Ue:e:{for(var W=T.key,$=E;$!==null;){if($.key===W){if(W=T.type,W===ze){if($.tag===7){o(S,$.sibling),E=d($,T.props.children),E.return=S,S=E;break e}}else if($.elementType===W||typeof W=="object"&&W!==null&&W.$$typeof===ct&&ep(W)===$.type){o(S,$.sibling),E=d($,T.props),E.ref=rs(S,$,T),E.return=S,S=E;break e}o(S,$);break}else i(S,$);$=$.sibling}T.type===ze?(E=Er(T.props.children,S.mode,b,T.key),E.return=S,S=E):(b=la(T.type,T.key,T.props,null,S.mode,b),b.ref=rs(S,E,T),b.return=S,S=b)}return m(S);case Ne:e:{for($=T.key;E!==null;){if(E.key===$)if(E.tag===4&&E.stateNode.containerInfo===T.containerInfo&&E.stateNode.implementation===T.implementation){o(S,E.sibling),E=d(E,T.children||[]),E.return=S,S=E;break e}else{o(S,E);break}else i(S,E);E=E.sibling}E=cc(T,S.mode,b),E.return=S,S=E}return m(S);case ct:return $=T._init,Le(S,E,$(T._payload),b)}if(Oi(T))return j(S,E,T,b);if(G(T))return H(S,E,T,b);Uo(S,T)}return typeof T=="string"&&T!==""||typeof T=="number"?(T=""+T,E!==null&&E.tag===6?(o(S,E.sibling),E=d(E,T),E.return=S,S=E):(o(S,E),E=uc(T,S.mode,b),E.return=S,S=E),m(S)):o(S,E)}return Le}var oi=tp(!0),np=tp(!1),zo=Fn(null),Bo=null,ai=null,vu=null;function wu(){vu=ai=Bo=null}function ku(n){var i=zo.current;Ce(zo),n._currentValue=i}function Eu(n,i,o){for(;n!==null;){var l=n.alternate;if((n.childLanes&i)!==i?(n.childLanes|=i,l!==null&&(l.childLanes|=i)):l!==null&&(l.childLanes&i)!==i&&(l.childLanes|=i),n===o)break;n=n.return}}function li(n,i){Bo=n,vu=ai=null,n=n.dependencies,n!==null&&n.firstContext!==null&&((n.lanes&i)!==0&&(ft=!0),n.firstContext=null)}function Mt(n){var i=n._currentValue;if(vu!==n)if(n={context:n,memoizedValue:i,next:null},ai===null){if(Bo===null)throw Error(r(308));ai=n,Bo.dependencies={lanes:0,firstContext:n}}else ai=ai.next=n;return i}var mr=null;function Cu(n){mr===null?mr=[n]:mr.push(n)}function rp(n,i,o,l){var d=i.interleaved;return d===null?(o.next=o,Cu(i)):(o.next=d.next,d.next=o),i.interleaved=o,vn(n,l)}function vn(n,i){n.lanes|=i;var o=n.alternate;for(o!==null&&(o.lanes|=i),o=n,n=n.return;n!==null;)n.childLanes|=i,o=n.alternate,o!==null&&(o.childLanes|=i),o=n,n=n.return;return o.tag===3?o.stateNode:null}var Bn=!1;function Su(n){n.updateQueue={baseState:n.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function ip(n,i){n=n.updateQueue,i.updateQueue===n&&(i.updateQueue={baseState:n.baseState,firstBaseUpdate:n.firstBaseUpdate,lastBaseUpdate:n.lastBaseUpdate,shared:n.shared,effects:n.effects})}function wn(n,i){return{eventTime:n,lane:i,tag:0,payload:null,callback:null,next:null}}function Vn(n,i,o){var l=n.updateQueue;if(l===null)return null;if(l=l.shared,(ie&2)!==0){var d=l.pending;return d===null?i.next=i:(i.next=d.next,d.next=i),l.pending=i,vn(n,o)}return d=l.interleaved,d===null?(i.next=i,Cu(l)):(i.next=d.next,d.next=i),l.interleaved=i,vn(n,o)}function Vo(n,i,o){if(i=i.updateQueue,i!==null&&(i=i.shared,(o&4194240)!==0)){var l=i.lanes;l&=n.pendingLanes,o|=l,i.lanes=o,Ul(n,o)}}function sp(n,i){var o=n.updateQueue,l=n.alternate;if(l!==null&&(l=l.updateQueue,o===l)){var d=null,h=null;if(o=o.firstBaseUpdate,o!==null){do{var m={eventTime:o.eventTime,lane:o.lane,tag:o.tag,payload:o.payload,callback:o.callback,next:null};h===null?d=h=m:h=h.next=m,o=o.next}while(o!==null);h===null?d=h=i:h=h.next=i}else d=h=i;o={baseState:l.baseState,firstBaseUpdate:d,lastBaseUpdate:h,shared:l.shared,effects:l.effects},n.updateQueue=o;return}n=o.lastBaseUpdate,n===null?o.firstBaseUpdate=i:n.next=i,o.lastBaseUpdate=i}function jo(n,i,o,l){var d=n.updateQueue;Bn=!1;var h=d.firstBaseUpdate,m=d.lastBaseUpdate,_=d.shared.pending;if(_!==null){d.shared.pending=null;var k=_,I=k.next;k.next=null,m===null?h=I:m.next=I,m=k;var A=n.alternate;A!==null&&(A=A.updateQueue,_=A.lastBaseUpdate,_!==m&&(_===null?A.firstBaseUpdate=I:_.next=I,A.lastBaseUpdate=k))}if(h!==null){var O=d.baseState;m=0,A=I=k=null,_=h;do{var R=_.lane,F=_.eventTime;if((l&R)===R){A!==null&&(A=A.next={eventTime:F,lane:0,tag:_.tag,payload:_.payload,callback:_.callback,next:null});e:{var j=n,H=_;switch(R=i,F=o,H.tag){case 1:if(j=H.payload,typeof j=="function"){O=j.call(F,O,R);break e}O=j;break e;case 3:j.flags=j.flags&-65537|128;case 0:if(j=H.payload,R=typeof j=="function"?j.call(F,O,R):j,R==null)break e;O=V({},O,R);break e;case 2:Bn=!0}}_.callback!==null&&_.lane!==0&&(n.flags|=64,R=d.effects,R===null?d.effects=[_]:R.push(_))}else F={eventTime:F,lane:R,tag:_.tag,payload:_.payload,callback:_.callback,next:null},A===null?(I=A=F,k=O):A=A.next=F,m|=R;if(_=_.next,_===null){if(_=d.shared.pending,_===null)break;R=_,_=R.next,R.next=null,d.lastBaseUpdate=R,d.shared.pending=null}}while(!0);if(A===null&&(k=O),d.baseState=k,d.firstBaseUpdate=I,d.lastBaseUpdate=A,i=d.shared.interleaved,i!==null){d=i;do m|=d.lane,d=d.next;while(d!==i)}else h===null&&(d.shared.lanes=0);yr|=m,n.lanes=m,n.memoizedState=O}}function op(n,i,o){if(n=i.effects,i.effects=null,n!==null)for(i=0;i<n.length;i++){var l=n[i],d=l.callback;if(d!==null){if(l.callback=null,l=o,typeof d!="function")throw Error(r(191,d));d.call(l)}}}var is={},ln=Fn(is),ss=Fn(is),os=Fn(is);function gr(n){if(n===is)throw Error(r(174));return n}function Tu(n,i){switch(ve(os,i),ve(ss,n),ve(ln,is),n=i.nodeType,n){case 9:case 11:i=(i=i.documentElement)?i.namespaceURI:Il(null,"");break;default:n=n===8?i.parentNode:i,i=n.namespaceURI||null,n=n.tagName,i=Il(i,n)}Ce(ln),ve(ln,i)}function ui(){Ce(ln),Ce(ss),Ce(os)}function ap(n){gr(os.current);var i=gr(ln.current),o=Il(i,n.type);i!==o&&(ve(ss,n),ve(ln,o))}function Iu(n){ss.current===n&&(Ce(ln),Ce(ss))}var Re=Fn(0);function Ho(n){for(var i=n;i!==null;){if(i.tag===13){var o=i.memoizedState;if(o!==null&&(o=o.dehydrated,o===null||o.data==="$?"||o.data==="$!"))return i}else if(i.tag===19&&i.memoizedProps.revealOrder!==void 0){if((i.flags&128)!==0)return i}else if(i.child!==null){i.child.return=i,i=i.child;continue}if(i===n)break;for(;i.sibling===null;){if(i.return===null||i.return===n)return null;i=i.return}i.sibling.return=i.return,i=i.sibling}return null}var Nu=[];function Ru(){for(var n=0;n<Nu.length;n++)Nu[n]._workInProgressVersionPrimary=null;Nu.length=0}var Wo=Z.ReactCurrentDispatcher,Pu=Z.ReactCurrentBatchConfig,_r=0,Pe=null,Be=null,We=null,$o=!1,as=!1,ls=0,d0=0;function et(){throw Error(r(321))}function Au(n,i){if(i===null)return!1;for(var o=0;o<i.length&&o<n.length;o++)if(!$t(n[o],i[o]))return!1;return!0}function xu(n,i,o,l,d,h){if(_r=h,Pe=i,i.memoizedState=null,i.updateQueue=null,i.lanes=0,Wo.current=n===null||n.memoizedState===null?m0:g0,n=o(l,d),as){h=0;do{if(as=!1,ls=0,25<=h)throw Error(r(301));h+=1,We=Be=null,i.updateQueue=null,Wo.current=_0,n=o(l,d)}while(as)}if(Wo.current=Go,i=Be!==null&&Be.next!==null,_r=0,We=Be=Pe=null,$o=!1,i)throw Error(r(300));return n}function Ou(){var n=ls!==0;return ls=0,n}function un(){var n={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return We===null?Pe.memoizedState=We=n:We=We.next=n,We}function bt(){if(Be===null){var n=Pe.alternate;n=n!==null?n.memoizedState:null}else n=Be.next;var i=We===null?Pe.memoizedState:We.next;if(i!==null)We=i,Be=n;else{if(n===null)throw Error(r(310));Be=n,n={memoizedState:Be.memoizedState,baseState:Be.baseState,baseQueue:Be.baseQueue,queue:Be.queue,next:null},We===null?Pe.memoizedState=We=n:We=We.next=n}return We}function us(n,i){return typeof i=="function"?i(n):i}function Mu(n){var i=bt(),o=i.queue;if(o===null)throw Error(r(311));o.lastRenderedReducer=n;var l=Be,d=l.baseQueue,h=o.pending;if(h!==null){if(d!==null){var m=d.next;d.next=h.next,h.next=m}l.baseQueue=d=h,o.pending=null}if(d!==null){h=d.next,l=l.baseState;var _=m=null,k=null,I=h;do{var A=I.lane;if((_r&A)===A)k!==null&&(k=k.next={lane:0,action:I.action,hasEagerState:I.hasEagerState,eagerState:I.eagerState,next:null}),l=I.hasEagerState?I.eagerState:n(l,I.action);else{var O={lane:A,action:I.action,hasEagerState:I.hasEagerState,eagerState:I.eagerState,next:null};k===null?(_=k=O,m=l):k=k.next=O,Pe.lanes|=A,yr|=A}I=I.next}while(I!==null&&I!==h);k===null?m=l:k.next=_,$t(l,i.memoizedState)||(ft=!0),i.memoizedState=l,i.baseState=m,i.baseQueue=k,o.lastRenderedState=l}if(n=o.interleaved,n!==null){d=n;do h=d.lane,Pe.lanes|=h,yr|=h,d=d.next;while(d!==n)}else d===null&&(o.lanes=0);return[i.memoizedState,o.dispatch]}function bu(n){var i=bt(),o=i.queue;if(o===null)throw Error(r(311));o.lastRenderedReducer=n;var l=o.dispatch,d=o.pending,h=i.memoizedState;if(d!==null){o.pending=null;var m=d=d.next;do h=n(h,m.action),m=m.next;while(m!==d);$t(h,i.memoizedState)||(ft=!0),i.memoizedState=h,i.baseQueue===null&&(i.baseState=h),o.lastRenderedState=h}return[h,l]}function lp(){}function up(n,i){var o=Pe,l=bt(),d=i(),h=!$t(l.memoizedState,d);if(h&&(l.memoizedState=d,ft=!0),l=l.queue,Du(hp.bind(null,o,l,n),[n]),l.getSnapshot!==i||h||We!==null&&We.memoizedState.tag&1){if(o.flags|=2048,cs(9,dp.bind(null,o,l,d,i),void 0,null),$e===null)throw Error(r(349));(_r&30)!==0||cp(o,i,d)}return d}function cp(n,i,o){n.flags|=16384,n={getSnapshot:i,value:o},i=Pe.updateQueue,i===null?(i={lastEffect:null,stores:null},Pe.updateQueue=i,i.stores=[n]):(o=i.stores,o===null?i.stores=[n]:o.push(n))}function dp(n,i,o,l){i.value=o,i.getSnapshot=l,fp(i)&&pp(n)}function hp(n,i,o){return o(function(){fp(i)&&pp(n)})}function fp(n){var i=n.getSnapshot;n=n.value;try{var o=i();return!$t(n,o)}catch{return!0}}function pp(n){var i=vn(n,1);i!==null&&Yt(i,n,1,-1)}function mp(n){var i=un();return typeof n=="function"&&(n=n()),i.memoizedState=i.baseState=n,n={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:us,lastRenderedState:n},i.queue=n,n=n.dispatch=p0.bind(null,Pe,n),[i.memoizedState,n]}function cs(n,i,o,l){return n={tag:n,create:i,destroy:o,deps:l,next:null},i=Pe.updateQueue,i===null?(i={lastEffect:null,stores:null},Pe.updateQueue=i,i.lastEffect=n.next=n):(o=i.lastEffect,o===null?i.lastEffect=n.next=n:(l=o.next,o.next=n,n.next=l,i.lastEffect=n)),n}function gp(){return bt().memoizedState}function qo(n,i,o,l){var d=un();Pe.flags|=n,d.memoizedState=cs(1|i,o,void 0,l===void 0?null:l)}function Ko(n,i,o,l){var d=bt();l=l===void 0?null:l;var h=void 0;if(Be!==null){var m=Be.memoizedState;if(h=m.destroy,l!==null&&Au(l,m.deps)){d.memoizedState=cs(i,o,h,l);return}}Pe.flags|=n,d.memoizedState=cs(1|i,o,h,l)}function _p(n,i){return qo(8390656,8,n,i)}function Du(n,i){return Ko(2048,8,n,i)}function yp(n,i){return Ko(4,2,n,i)}function vp(n,i){return Ko(4,4,n,i)}function wp(n,i){if(typeof i=="function")return n=n(),i(n),function(){i(null)};if(i!=null)return n=n(),i.current=n,function(){i.current=null}}function kp(n,i,o){return o=o!=null?o.concat([n]):null,Ko(4,4,wp.bind(null,i,n),o)}function Lu(){}function Ep(n,i){var o=bt();i=i===void 0?null:i;var l=o.memoizedState;return l!==null&&i!==null&&Au(i,l[1])?l[0]:(o.memoizedState=[n,i],n)}function Cp(n,i){var o=bt();i=i===void 0?null:i;var l=o.memoizedState;return l!==null&&i!==null&&Au(i,l[1])?l[0]:(n=n(),o.memoizedState=[n,i],n)}function Sp(n,i,o){return(_r&21)===0?(n.baseState&&(n.baseState=!1,ft=!0),n.memoizedState=o):($t(o,i)||(o=Zh(),Pe.lanes|=o,yr|=o,n.baseState=!0),i)}function h0(n,i){var o=pe;pe=o!==0&&4>o?o:4,n(!0);var l=Pu.transition;Pu.transition={};try{n(!1),i()}finally{pe=o,Pu.transition=l}}function Tp(){return bt().memoizedState}function f0(n,i,o){var l=$n(n);if(o={lane:l,action:o,hasEagerState:!1,eagerState:null,next:null},Ip(n))Np(i,o);else if(o=rp(n,i,o,l),o!==null){var d=ot();Yt(o,n,l,d),Rp(o,i,l)}}function p0(n,i,o){var l=$n(n),d={lane:l,action:o,hasEagerState:!1,eagerState:null,next:null};if(Ip(n))Np(i,d);else{var h=n.alternate;if(n.lanes===0&&(h===null||h.lanes===0)&&(h=i.lastRenderedReducer,h!==null))try{var m=i.lastRenderedState,_=h(m,o);if(d.hasEagerState=!0,d.eagerState=_,$t(_,m)){var k=i.interleaved;k===null?(d.next=d,Cu(i)):(d.next=k.next,k.next=d),i.interleaved=d;return}}catch{}finally{}o=rp(n,i,d,l),o!==null&&(d=ot(),Yt(o,n,l,d),Rp(o,i,l))}}function Ip(n){var i=n.alternate;return n===Pe||i!==null&&i===Pe}function Np(n,i){as=$o=!0;var o=n.pending;o===null?i.next=i:(i.next=o.next,o.next=i),n.pending=i}function Rp(n,i,o){if((o&4194240)!==0){var l=i.lanes;l&=n.pendingLanes,o|=l,i.lanes=o,Ul(n,o)}}var Go={readContext:Mt,useCallback:et,useContext:et,useEffect:et,useImperativeHandle:et,useInsertionEffect:et,useLayoutEffect:et,useMemo:et,useReducer:et,useRef:et,useState:et,useDebugValue:et,useDeferredValue:et,useTransition:et,useMutableSource:et,useSyncExternalStore:et,useId:et,unstable_isNewReconciler:!1},m0={readContext:Mt,useCallback:function(n,i){return un().memoizedState=[n,i===void 0?null:i],n},useContext:Mt,useEffect:_p,useImperativeHandle:function(n,i,o){return o=o!=null?o.concat([n]):null,qo(4194308,4,wp.bind(null,i,n),o)},useLayoutEffect:function(n,i){return qo(4194308,4,n,i)},useInsertionEffect:function(n,i){return qo(4,2,n,i)},useMemo:function(n,i){var o=un();return i=i===void 0?null:i,n=n(),o.memoizedState=[n,i],n},useReducer:function(n,i,o){var l=un();return i=o!==void 0?o(i):i,l.memoizedState=l.baseState=i,n={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:n,lastRenderedState:i},l.queue=n,n=n.dispatch=f0.bind(null,Pe,n),[l.memoizedState,n]},useRef:function(n){var i=un();return n={current:n},i.memoizedState=n},useState:mp,useDebugValue:Lu,useDeferredValue:function(n){return un().memoizedState=n},useTransition:function(){var n=mp(!1),i=n[0];return n=h0.bind(null,n[1]),un().memoizedState=n,[i,n]},useMutableSource:function(){},useSyncExternalStore:function(n,i,o){var l=Pe,d=un();if(Te){if(o===void 0)throw Error(r(407));o=o()}else{if(o=i(),$e===null)throw Error(r(349));(_r&30)!==0||cp(l,i,o)}d.memoizedState=o;var h={value:o,getSnapshot:i};return d.queue=h,_p(hp.bind(null,l,h,n),[n]),l.flags|=2048,cs(9,dp.bind(null,l,h,o,i),void 0,null),o},useId:function(){var n=un(),i=$e.identifierPrefix;if(Te){var o=yn,l=_n;o=(l&~(1<<32-Wt(l)-1)).toString(32)+o,i=":"+i+"R"+o,o=ls++,0<o&&(i+="H"+o.toString(32)),i+=":"}else o=d0++,i=":"+i+"r"+o.toString(32)+":";return n.memoizedState=i},unstable_isNewReconciler:!1},g0={readContext:Mt,useCallback:Ep,useContext:Mt,useEffect:Du,useImperativeHandle:kp,useInsertionEffect:yp,useLayoutEffect:vp,useMemo:Cp,useReducer:Mu,useRef:gp,useState:function(){return Mu(us)},useDebugValue:Lu,useDeferredValue:function(n){var i=bt();return Sp(i,Be.memoizedState,n)},useTransition:function(){var n=Mu(us)[0],i=bt().memoizedState;return[n,i]},useMutableSource:lp,useSyncExternalStore:up,useId:Tp,unstable_isNewReconciler:!1},_0={readContext:Mt,useCallback:Ep,useContext:Mt,useEffect:Du,useImperativeHandle:kp,useInsertionEffect:yp,useLayoutEffect:vp,useMemo:Cp,useReducer:bu,useRef:gp,useState:function(){return bu(us)},useDebugValue:Lu,useDeferredValue:function(n){var i=bt();return Be===null?i.memoizedState=n:Sp(i,Be.memoizedState,n)},useTransition:function(){var n=bu(us)[0],i=bt().memoizedState;return[n,i]},useMutableSource:lp,useSyncExternalStore:up,useId:Tp,unstable_isNewReconciler:!1};function Kt(n,i){if(n&&n.defaultProps){i=V({},i),n=n.defaultProps;for(var o in n)i[o]===void 0&&(i[o]=n[o]);return i}return i}function Fu(n,i,o,l){i=n.memoizedState,o=o(l,i),o=o==null?i:V({},i,o),n.memoizedState=o,n.lanes===0&&(n.updateQueue.baseState=o)}var Qo={isMounted:function(n){return(n=n._reactInternals)?cr(n)===n:!1},enqueueSetState:function(n,i,o){n=n._reactInternals;var l=ot(),d=$n(n),h=wn(l,d);h.payload=i,o!=null&&(h.callback=o),i=Vn(n,h,d),i!==null&&(Yt(i,n,d,l),Vo(i,n,d))},enqueueReplaceState:function(n,i,o){n=n._reactInternals;var l=ot(),d=$n(n),h=wn(l,d);h.tag=1,h.payload=i,o!=null&&(h.callback=o),i=Vn(n,h,d),i!==null&&(Yt(i,n,d,l),Vo(i,n,d))},enqueueForceUpdate:function(n,i){n=n._reactInternals;var o=ot(),l=$n(n),d=wn(o,l);d.tag=2,i!=null&&(d.callback=i),i=Vn(n,d,l),i!==null&&(Yt(i,n,l,o),Vo(i,n,l))}};function Pp(n,i,o,l,d,h,m){return n=n.stateNode,typeof n.shouldComponentUpdate=="function"?n.shouldComponentUpdate(l,h,m):i.prototype&&i.prototype.isPureReactComponent?!Yi(o,l)||!Yi(d,h):!0}function Ap(n,i,o){var l=!1,d=Un,h=i.contextType;return typeof h=="object"&&h!==null?h=Mt(h):(d=ht(i)?hr:Ze.current,l=i.contextTypes,h=(l=l!=null)?ni(n,d):Un),i=new i(o,h),n.memoizedState=i.state!==null&&i.state!==void 0?i.state:null,i.updater=Qo,n.stateNode=i,i._reactInternals=n,l&&(n=n.stateNode,n.__reactInternalMemoizedUnmaskedChildContext=d,n.__reactInternalMemoizedMaskedChildContext=h),i}function xp(n,i,o,l){n=i.state,typeof i.componentWillReceiveProps=="function"&&i.componentWillReceiveProps(o,l),typeof i.UNSAFE_componentWillReceiveProps=="function"&&i.UNSAFE_componentWillReceiveProps(o,l),i.state!==n&&Qo.enqueueReplaceState(i,i.state,null)}function Uu(n,i,o,l){var d=n.stateNode;d.props=o,d.state=n.memoizedState,d.refs={},Su(n);var h=i.contextType;typeof h=="object"&&h!==null?d.context=Mt(h):(h=ht(i)?hr:Ze.current,d.context=ni(n,h)),d.state=n.memoizedState,h=i.getDerivedStateFromProps,typeof h=="function"&&(Fu(n,i,h,o),d.state=n.memoizedState),typeof i.getDerivedStateFromProps=="function"||typeof d.getSnapshotBeforeUpdate=="function"||typeof d.UNSAFE_componentWillMount!="function"&&typeof d.componentWillMount!="function"||(i=d.state,typeof d.componentWillMount=="function"&&d.componentWillMount(),typeof d.UNSAFE_componentWillMount=="function"&&d.UNSAFE_componentWillMount(),i!==d.state&&Qo.enqueueReplaceState(d,d.state,null),jo(n,o,d,l),d.state=n.memoizedState),typeof d.componentDidMount=="function"&&(n.flags|=4194308)}function ci(n,i){try{var o="",l=i;do o+=se(l),l=l.return;while(l);var d=o}catch(h){d=`
Error generating stack: `+h.message+`
`+h.stack}return{value:n,source:i,stack:d,digest:null}}function zu(n,i,o){return{value:n,source:null,stack:o??null,digest:i??null}}function Bu(n,i){try{console.error(i.value)}catch(o){setTimeout(function(){throw o})}}var y0=typeof WeakMap=="function"?WeakMap:Map;function Op(n,i,o){o=wn(-1,o),o.tag=3,o.payload={element:null};var l=i.value;return o.callback=function(){na||(na=!0,tc=l),Bu(n,i)},o}function Mp(n,i,o){o=wn(-1,o),o.tag=3;var l=n.type.getDerivedStateFromError;if(typeof l=="function"){var d=i.value;o.payload=function(){return l(d)},o.callback=function(){Bu(n,i)}}var h=n.stateNode;return h!==null&&typeof h.componentDidCatch=="function"&&(o.callback=function(){Bu(n,i),typeof l!="function"&&(Hn===null?Hn=new Set([this]):Hn.add(this));var m=i.stack;this.componentDidCatch(i.value,{componentStack:m!==null?m:""})}),o}function bp(n,i,o){var l=n.pingCache;if(l===null){l=n.pingCache=new y0;var d=new Set;l.set(i,d)}else d=l.get(i),d===void 0&&(d=new Set,l.set(i,d));d.has(o)||(d.add(o),n=O0.bind(null,n,i,o),i.then(n,n))}function Dp(n){do{var i;if((i=n.tag===13)&&(i=n.memoizedState,i=i!==null?i.dehydrated!==null:!0),i)return n;n=n.return}while(n!==null);return null}function Lp(n,i,o,l,d){return(n.mode&1)===0?(n===i?n.flags|=65536:(n.flags|=128,o.flags|=131072,o.flags&=-52805,o.tag===1&&(o.alternate===null?o.tag=17:(i=wn(-1,1),i.tag=2,Vn(o,i,1))),o.lanes|=1),n):(n.flags|=65536,n.lanes=d,n)}var v0=Z.ReactCurrentOwner,ft=!1;function st(n,i,o,l){i.child=n===null?np(i,null,o,l):oi(i,n.child,o,l)}function Fp(n,i,o,l,d){o=o.render;var h=i.ref;return li(i,d),l=xu(n,i,o,l,h,d),o=Ou(),n!==null&&!ft?(i.updateQueue=n.updateQueue,i.flags&=-2053,n.lanes&=~d,kn(n,i,d)):(Te&&o&&pu(i),i.flags|=1,st(n,i,l,d),i.child)}function Up(n,i,o,l,d){if(n===null){var h=o.type;return typeof h=="function"&&!lc(h)&&h.defaultProps===void 0&&o.compare===null&&o.defaultProps===void 0?(i.tag=15,i.type=h,zp(n,i,h,l,d)):(n=la(o.type,null,l,i,i.mode,d),n.ref=i.ref,n.return=i,i.child=n)}if(h=n.child,(n.lanes&d)===0){var m=h.memoizedProps;if(o=o.compare,o=o!==null?o:Yi,o(m,l)&&n.ref===i.ref)return kn(n,i,d)}return i.flags|=1,n=Kn(h,l),n.ref=i.ref,n.return=i,i.child=n}function zp(n,i,o,l,d){if(n!==null){var h=n.memoizedProps;if(Yi(h,l)&&n.ref===i.ref)if(ft=!1,i.pendingProps=l=h,(n.lanes&d)!==0)(n.flags&131072)!==0&&(ft=!0);else return i.lanes=n.lanes,kn(n,i,d)}return Vu(n,i,o,l,d)}function Bp(n,i,o){var l=i.pendingProps,d=l.children,h=n!==null?n.memoizedState:null;if(l.mode==="hidden")if((i.mode&1)===0)i.memoizedState={baseLanes:0,cachePool:null,transitions:null},ve(hi,It),It|=o;else{if((o&1073741824)===0)return n=h!==null?h.baseLanes|o:o,i.lanes=i.childLanes=1073741824,i.memoizedState={baseLanes:n,cachePool:null,transitions:null},i.updateQueue=null,ve(hi,It),It|=n,null;i.memoizedState={baseLanes:0,cachePool:null,transitions:null},l=h!==null?h.baseLanes:o,ve(hi,It),It|=l}else h!==null?(l=h.baseLanes|o,i.memoizedState=null):l=o,ve(hi,It),It|=l;return st(n,i,d,o),i.child}function Vp(n,i){var o=i.ref;(n===null&&o!==null||n!==null&&n.ref!==o)&&(i.flags|=512,i.flags|=2097152)}function Vu(n,i,o,l,d){var h=ht(o)?hr:Ze.current;return h=ni(i,h),li(i,d),o=xu(n,i,o,l,h,d),l=Ou(),n!==null&&!ft?(i.updateQueue=n.updateQueue,i.flags&=-2053,n.lanes&=~d,kn(n,i,d)):(Te&&l&&pu(i),i.flags|=1,st(n,i,o,d),i.child)}function jp(n,i,o,l,d){if(ht(o)){var h=!0;Mo(i)}else h=!1;if(li(i,d),i.stateNode===null)Xo(n,i),Ap(i,o,l),Uu(i,o,l,d),l=!0;else if(n===null){var m=i.stateNode,_=i.memoizedProps;m.props=_;var k=m.context,I=o.contextType;typeof I=="object"&&I!==null?I=Mt(I):(I=ht(o)?hr:Ze.current,I=ni(i,I));var A=o.getDerivedStateFromProps,O=typeof A=="function"||typeof m.getSnapshotBeforeUpdate=="function";O||typeof m.UNSAFE_componentWillReceiveProps!="function"&&typeof m.componentWillReceiveProps!="function"||(_!==l||k!==I)&&xp(i,m,l,I),Bn=!1;var R=i.memoizedState;m.state=R,jo(i,l,m,d),k=i.memoizedState,_!==l||R!==k||dt.current||Bn?(typeof A=="function"&&(Fu(i,o,A,l),k=i.memoizedState),(_=Bn||Pp(i,o,_,l,R,k,I))?(O||typeof m.UNSAFE_componentWillMount!="function"&&typeof m.componentWillMount!="function"||(typeof m.componentWillMount=="function"&&m.componentWillMount(),typeof m.UNSAFE_componentWillMount=="function"&&m.UNSAFE_componentWillMount()),typeof m.componentDidMount=="function"&&(i.flags|=4194308)):(typeof m.componentDidMount=="function"&&(i.flags|=4194308),i.memoizedProps=l,i.memoizedState=k),m.props=l,m.state=k,m.context=I,l=_):(typeof m.componentDidMount=="function"&&(i.flags|=4194308),l=!1)}else{m=i.stateNode,ip(n,i),_=i.memoizedProps,I=i.type===i.elementType?_:Kt(i.type,_),m.props=I,O=i.pendingProps,R=m.context,k=o.contextType,typeof k=="object"&&k!==null?k=Mt(k):(k=ht(o)?hr:Ze.current,k=ni(i,k));var F=o.getDerivedStateFromProps;(A=typeof F=="function"||typeof m.getSnapshotBeforeUpdate=="function")||typeof m.UNSAFE_componentWillReceiveProps!="function"&&typeof m.componentWillReceiveProps!="function"||(_!==O||R!==k)&&xp(i,m,l,k),Bn=!1,R=i.memoizedState,m.state=R,jo(i,l,m,d);var j=i.memoizedState;_!==O||R!==j||dt.current||Bn?(typeof F=="function"&&(Fu(i,o,F,l),j=i.memoizedState),(I=Bn||Pp(i,o,I,l,R,j,k)||!1)?(A||typeof m.UNSAFE_componentWillUpdate!="function"&&typeof m.componentWillUpdate!="function"||(typeof m.componentWillUpdate=="function"&&m.componentWillUpdate(l,j,k),typeof m.UNSAFE_componentWillUpdate=="function"&&m.UNSAFE_componentWillUpdate(l,j,k)),typeof m.componentDidUpdate=="function"&&(i.flags|=4),typeof m.getSnapshotBeforeUpdate=="function"&&(i.flags|=1024)):(typeof m.componentDidUpdate!="function"||_===n.memoizedProps&&R===n.memoizedState||(i.flags|=4),typeof m.getSnapshotBeforeUpdate!="function"||_===n.memoizedProps&&R===n.memoizedState||(i.flags|=1024),i.memoizedProps=l,i.memoizedState=j),m.props=l,m.state=j,m.context=k,l=I):(typeof m.componentDidUpdate!="function"||_===n.memoizedProps&&R===n.memoizedState||(i.flags|=4),typeof m.getSnapshotBeforeUpdate!="function"||_===n.memoizedProps&&R===n.memoizedState||(i.flags|=1024),l=!1)}return ju(n,i,o,l,h,d)}function ju(n,i,o,l,d,h){Vp(n,i);var m=(i.flags&128)!==0;if(!l&&!m)return d&&Kf(i,o,!1),kn(n,i,h);l=i.stateNode,v0.current=i;var _=m&&typeof o.getDerivedStateFromError!="function"?null:l.render();return i.flags|=1,n!==null&&m?(i.child=oi(i,n.child,null,h),i.child=oi(i,null,_,h)):st(n,i,_,h),i.memoizedState=l.state,d&&Kf(i,o,!0),i.child}function Hp(n){var i=n.stateNode;i.pendingContext?$f(n,i.pendingContext,i.pendingContext!==i.context):i.context&&$f(n,i.context,!1),Tu(n,i.containerInfo)}function Wp(n,i,o,l,d){return si(),yu(d),i.flags|=256,st(n,i,o,l),i.child}var Hu={dehydrated:null,treeContext:null,retryLane:0};function Wu(n){return{baseLanes:n,cachePool:null,transitions:null}}function $p(n,i,o){var l=i.pendingProps,d=Re.current,h=!1,m=(i.flags&128)!==0,_;if((_=m)||(_=n!==null&&n.memoizedState===null?!1:(d&2)!==0),_?(h=!0,i.flags&=-129):(n===null||n.memoizedState!==null)&&(d|=1),ve(Re,d&1),n===null)return _u(i),n=i.memoizedState,n!==null&&(n=n.dehydrated,n!==null)?((i.mode&1)===0?i.lanes=1:n.data==="$!"?i.lanes=8:i.lanes=1073741824,null):(m=l.children,n=l.fallback,h?(l=i.mode,h=i.child,m={mode:"hidden",children:m},(l&1)===0&&h!==null?(h.childLanes=0,h.pendingProps=m):h=ua(m,l,0,null),n=Er(n,l,o,null),h.return=i,n.return=i,h.sibling=n,i.child=h,i.child.memoizedState=Wu(o),i.memoizedState=Hu,n):$u(i,m));if(d=n.memoizedState,d!==null&&(_=d.dehydrated,_!==null))return w0(n,i,m,l,_,d,o);if(h){h=l.fallback,m=i.mode,d=n.child,_=d.sibling;var k={mode:"hidden",children:l.children};return(m&1)===0&&i.child!==d?(l=i.child,l.childLanes=0,l.pendingProps=k,i.deletions=null):(l=Kn(d,k),l.subtreeFlags=d.subtreeFlags&14680064),_!==null?h=Kn(_,h):(h=Er(h,m,o,null),h.flags|=2),h.return=i,l.return=i,l.sibling=h,i.child=l,l=h,h=i.child,m=n.child.memoizedState,m=m===null?Wu(o):{baseLanes:m.baseLanes|o,cachePool:null,transitions:m.transitions},h.memoizedState=m,h.childLanes=n.childLanes&~o,i.memoizedState=Hu,l}return h=n.child,n=h.sibling,l=Kn(h,{mode:"visible",children:l.children}),(i.mode&1)===0&&(l.lanes=o),l.return=i,l.sibling=null,n!==null&&(o=i.deletions,o===null?(i.deletions=[n],i.flags|=16):o.push(n)),i.child=l,i.memoizedState=null,l}function $u(n,i){return i=ua({mode:"visible",children:i},n.mode,0,null),i.return=n,n.child=i}function Yo(n,i,o,l){return l!==null&&yu(l),oi(i,n.child,null,o),n=$u(i,i.pendingProps.children),n.flags|=2,i.memoizedState=null,n}function w0(n,i,o,l,d,h,m){if(o)return i.flags&256?(i.flags&=-257,l=zu(Error(r(422))),Yo(n,i,m,l)):i.memoizedState!==null?(i.child=n.child,i.flags|=128,null):(h=l.fallback,d=i.mode,l=ua({mode:"visible",children:l.children},d,0,null),h=Er(h,d,m,null),h.flags|=2,l.return=i,h.return=i,l.sibling=h,i.child=l,(i.mode&1)!==0&&oi(i,n.child,null,m),i.child.memoizedState=Wu(m),i.memoizedState=Hu,h);if((i.mode&1)===0)return Yo(n,i,m,null);if(d.data==="$!"){if(l=d.nextSibling&&d.nextSibling.dataset,l)var _=l.dgst;return l=_,h=Error(r(419)),l=zu(h,l,void 0),Yo(n,i,m,l)}if(_=(m&n.childLanes)!==0,ft||_){if(l=$e,l!==null){switch(m&-m){case 4:d=2;break;case 16:d=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:d=32;break;case 536870912:d=268435456;break;default:d=0}d=(d&(l.suspendedLanes|m))!==0?0:d,d!==0&&d!==h.retryLane&&(h.retryLane=d,vn(n,d),Yt(l,n,d,-1))}return ac(),l=zu(Error(r(421))),Yo(n,i,m,l)}return d.data==="$?"?(i.flags|=128,i.child=n.child,i=M0.bind(null,n),d._reactRetry=i,null):(n=h.treeContext,Tt=Ln(d.nextSibling),St=i,Te=!0,qt=null,n!==null&&(xt[Ot++]=_n,xt[Ot++]=yn,xt[Ot++]=fr,_n=n.id,yn=n.overflow,fr=i),i=$u(i,l.children),i.flags|=4096,i)}function qp(n,i,o){n.lanes|=i;var l=n.alternate;l!==null&&(l.lanes|=i),Eu(n.return,i,o)}function qu(n,i,o,l,d){var h=n.memoizedState;h===null?n.memoizedState={isBackwards:i,rendering:null,renderingStartTime:0,last:l,tail:o,tailMode:d}:(h.isBackwards=i,h.rendering=null,h.renderingStartTime=0,h.last=l,h.tail=o,h.tailMode=d)}function Kp(n,i,o){var l=i.pendingProps,d=l.revealOrder,h=l.tail;if(st(n,i,l.children,o),l=Re.current,(l&2)!==0)l=l&1|2,i.flags|=128;else{if(n!==null&&(n.flags&128)!==0)e:for(n=i.child;n!==null;){if(n.tag===13)n.memoizedState!==null&&qp(n,o,i);else if(n.tag===19)qp(n,o,i);else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===i)break e;for(;n.sibling===null;){if(n.return===null||n.return===i)break e;n=n.return}n.sibling.return=n.return,n=n.sibling}l&=1}if(ve(Re,l),(i.mode&1)===0)i.memoizedState=null;else switch(d){case"forwards":for(o=i.child,d=null;o!==null;)n=o.alternate,n!==null&&Ho(n)===null&&(d=o),o=o.sibling;o=d,o===null?(d=i.child,i.child=null):(d=o.sibling,o.sibling=null),qu(i,!1,d,o,h);break;case"backwards":for(o=null,d=i.child,i.child=null;d!==null;){if(n=d.alternate,n!==null&&Ho(n)===null){i.child=d;break}n=d.sibling,d.sibling=o,o=d,d=n}qu(i,!0,o,null,h);break;case"together":qu(i,!1,null,null,void 0);break;default:i.memoizedState=null}return i.child}function Xo(n,i){(i.mode&1)===0&&n!==null&&(n.alternate=null,i.alternate=null,i.flags|=2)}function kn(n,i,o){if(n!==null&&(i.dependencies=n.dependencies),yr|=i.lanes,(o&i.childLanes)===0)return null;if(n!==null&&i.child!==n.child)throw Error(r(153));if(i.child!==null){for(n=i.child,o=Kn(n,n.pendingProps),i.child=o,o.return=i;n.sibling!==null;)n=n.sibling,o=o.sibling=Kn(n,n.pendingProps),o.return=i;o.sibling=null}return i.child}function k0(n,i,o){switch(i.tag){case 3:Hp(i),si();break;case 5:ap(i);break;case 1:ht(i.type)&&Mo(i);break;case 4:Tu(i,i.stateNode.containerInfo);break;case 10:var l=i.type._context,d=i.memoizedProps.value;ve(zo,l._currentValue),l._currentValue=d;break;case 13:if(l=i.memoizedState,l!==null)return l.dehydrated!==null?(ve(Re,Re.current&1),i.flags|=128,null):(o&i.child.childLanes)!==0?$p(n,i,o):(ve(Re,Re.current&1),n=kn(n,i,o),n!==null?n.sibling:null);ve(Re,Re.current&1);break;case 19:if(l=(o&i.childLanes)!==0,(n.flags&128)!==0){if(l)return Kp(n,i,o);i.flags|=128}if(d=i.memoizedState,d!==null&&(d.rendering=null,d.tail=null,d.lastEffect=null),ve(Re,Re.current),l)break;return null;case 22:case 23:return i.lanes=0,Bp(n,i,o)}return kn(n,i,o)}var Gp,Ku,Qp,Yp;Gp=function(n,i){for(var o=i.child;o!==null;){if(o.tag===5||o.tag===6)n.appendChild(o.stateNode);else if(o.tag!==4&&o.child!==null){o.child.return=o,o=o.child;continue}if(o===i)break;for(;o.sibling===null;){if(o.return===null||o.return===i)return;o=o.return}o.sibling.return=o.return,o=o.sibling}},Ku=function(){},Qp=function(n,i,o,l){var d=n.memoizedProps;if(d!==l){n=i.stateNode,gr(ln.current);var h=null;switch(o){case"input":d=El(n,d),l=El(n,l),h=[];break;case"select":d=V({},d,{value:void 0}),l=V({},l,{value:void 0}),h=[];break;case"textarea":d=Tl(n,d),l=Tl(n,l),h=[];break;default:typeof d.onClick!="function"&&typeof l.onClick=="function"&&(n.onclick=Ao)}Nl(o,l);var m;o=null;for(I in d)if(!l.hasOwnProperty(I)&&d.hasOwnProperty(I)&&d[I]!=null)if(I==="style"){var _=d[I];for(m in _)_.hasOwnProperty(m)&&(o||(o={}),o[m]="")}else I!=="dangerouslySetInnerHTML"&&I!=="children"&&I!=="suppressContentEditableWarning"&&I!=="suppressHydrationWarning"&&I!=="autoFocus"&&(a.hasOwnProperty(I)?h||(h=[]):(h=h||[]).push(I,null));for(I in l){var k=l[I];if(_=d!=null?d[I]:void 0,l.hasOwnProperty(I)&&k!==_&&(k!=null||_!=null))if(I==="style")if(_){for(m in _)!_.hasOwnProperty(m)||k&&k.hasOwnProperty(m)||(o||(o={}),o[m]="");for(m in k)k.hasOwnProperty(m)&&_[m]!==k[m]&&(o||(o={}),o[m]=k[m])}else o||(h||(h=[]),h.push(I,o)),o=k;else I==="dangerouslySetInnerHTML"?(k=k?k.__html:void 0,_=_?_.__html:void 0,k!=null&&_!==k&&(h=h||[]).push(I,k)):I==="children"?typeof k!="string"&&typeof k!="number"||(h=h||[]).push(I,""+k):I!=="suppressContentEditableWarning"&&I!=="suppressHydrationWarning"&&(a.hasOwnProperty(I)?(k!=null&&I==="onScroll"&&Ee("scroll",n),h||_===k||(h=[])):(h=h||[]).push(I,k))}o&&(h=h||[]).push("style",o);var I=h;(i.updateQueue=I)&&(i.flags|=4)}},Yp=function(n,i,o,l){o!==l&&(i.flags|=4)};function ds(n,i){if(!Te)switch(n.tailMode){case"hidden":i=n.tail;for(var o=null;i!==null;)i.alternate!==null&&(o=i),i=i.sibling;o===null?n.tail=null:o.sibling=null;break;case"collapsed":o=n.tail;for(var l=null;o!==null;)o.alternate!==null&&(l=o),o=o.sibling;l===null?i||n.tail===null?n.tail=null:n.tail.sibling=null:l.sibling=null}}function tt(n){var i=n.alternate!==null&&n.alternate.child===n.child,o=0,l=0;if(i)for(var d=n.child;d!==null;)o|=d.lanes|d.childLanes,l|=d.subtreeFlags&14680064,l|=d.flags&14680064,d.return=n,d=d.sibling;else for(d=n.child;d!==null;)o|=d.lanes|d.childLanes,l|=d.subtreeFlags,l|=d.flags,d.return=n,d=d.sibling;return n.subtreeFlags|=l,n.childLanes=o,i}function E0(n,i,o){var l=i.pendingProps;switch(mu(i),i.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return tt(i),null;case 1:return ht(i.type)&&Oo(),tt(i),null;case 3:return l=i.stateNode,ui(),Ce(dt),Ce(Ze),Ru(),l.pendingContext&&(l.context=l.pendingContext,l.pendingContext=null),(n===null||n.child===null)&&(Fo(i)?i.flags|=4:n===null||n.memoizedState.isDehydrated&&(i.flags&256)===0||(i.flags|=1024,qt!==null&&(ic(qt),qt=null))),Ku(n,i),tt(i),null;case 5:Iu(i);var d=gr(os.current);if(o=i.type,n!==null&&i.stateNode!=null)Qp(n,i,o,l,d),n.ref!==i.ref&&(i.flags|=512,i.flags|=2097152);else{if(!l){if(i.stateNode===null)throw Error(r(166));return tt(i),null}if(n=gr(ln.current),Fo(i)){l=i.stateNode,o=i.type;var h=i.memoizedProps;switch(l[an]=i,l[ts]=h,n=(i.mode&1)!==0,o){case"dialog":Ee("cancel",l),Ee("close",l);break;case"iframe":case"object":case"embed":Ee("load",l);break;case"video":case"audio":for(d=0;d<Ji.length;d++)Ee(Ji[d],l);break;case"source":Ee("error",l);break;case"img":case"image":case"link":Ee("error",l),Ee("load",l);break;case"details":Ee("toggle",l);break;case"input":Ph(l,h),Ee("invalid",l);break;case"select":l._wrapperState={wasMultiple:!!h.multiple},Ee("invalid",l);break;case"textarea":Oh(l,h),Ee("invalid",l)}Nl(o,h),d=null;for(var m in h)if(h.hasOwnProperty(m)){var _=h[m];m==="children"?typeof _=="string"?l.textContent!==_&&(h.suppressHydrationWarning!==!0&&Po(l.textContent,_,n),d=["children",_]):typeof _=="number"&&l.textContent!==""+_&&(h.suppressHydrationWarning!==!0&&Po(l.textContent,_,n),d=["children",""+_]):a.hasOwnProperty(m)&&_!=null&&m==="onScroll"&&Ee("scroll",l)}switch(o){case"input":so(l),xh(l,h,!0);break;case"textarea":so(l),bh(l);break;case"select":case"option":break;default:typeof h.onClick=="function"&&(l.onclick=Ao)}l=d,i.updateQueue=l,l!==null&&(i.flags|=4)}else{m=d.nodeType===9?d:d.ownerDocument,n==="http://www.w3.org/1999/xhtml"&&(n=Dh(o)),n==="http://www.w3.org/1999/xhtml"?o==="script"?(n=m.createElement("div"),n.innerHTML="<script><\/script>",n=n.removeChild(n.firstChild)):typeof l.is=="string"?n=m.createElement(o,{is:l.is}):(n=m.createElement(o),o==="select"&&(m=n,l.multiple?m.multiple=!0:l.size&&(m.size=l.size))):n=m.createElementNS(n,o),n[an]=i,n[ts]=l,Gp(n,i,!1,!1),i.stateNode=n;e:{switch(m=Rl(o,l),o){case"dialog":Ee("cancel",n),Ee("close",n),d=l;break;case"iframe":case"object":case"embed":Ee("load",n),d=l;break;case"video":case"audio":for(d=0;d<Ji.length;d++)Ee(Ji[d],n);d=l;break;case"source":Ee("error",n),d=l;break;case"img":case"image":case"link":Ee("error",n),Ee("load",n),d=l;break;case"details":Ee("toggle",n),d=l;break;case"input":Ph(n,l),d=El(n,l),Ee("invalid",n);break;case"option":d=l;break;case"select":n._wrapperState={wasMultiple:!!l.multiple},d=V({},l,{value:void 0}),Ee("invalid",n);break;case"textarea":Oh(n,l),d=Tl(n,l),Ee("invalid",n);break;default:d=l}Nl(o,d),_=d;for(h in _)if(_.hasOwnProperty(h)){var k=_[h];h==="style"?Uh(n,k):h==="dangerouslySetInnerHTML"?(k=k?k.__html:void 0,k!=null&&Lh(n,k)):h==="children"?typeof k=="string"?(o!=="textarea"||k!=="")&&Mi(n,k):typeof k=="number"&&Mi(n,""+k):h!=="suppressContentEditableWarning"&&h!=="suppressHydrationWarning"&&h!=="autoFocus"&&(a.hasOwnProperty(h)?k!=null&&h==="onScroll"&&Ee("scroll",n):k!=null&&re(n,h,k,m))}switch(o){case"input":so(n),xh(n,l,!1);break;case"textarea":so(n),bh(n);break;case"option":l.value!=null&&n.setAttribute("value",""+fe(l.value));break;case"select":n.multiple=!!l.multiple,h=l.value,h!=null?Wr(n,!!l.multiple,h,!1):l.defaultValue!=null&&Wr(n,!!l.multiple,l.defaultValue,!0);break;default:typeof d.onClick=="function"&&(n.onclick=Ao)}switch(o){case"button":case"input":case"select":case"textarea":l=!!l.autoFocus;break e;case"img":l=!0;break e;default:l=!1}}l&&(i.flags|=4)}i.ref!==null&&(i.flags|=512,i.flags|=2097152)}return tt(i),null;case 6:if(n&&i.stateNode!=null)Yp(n,i,n.memoizedProps,l);else{if(typeof l!="string"&&i.stateNode===null)throw Error(r(166));if(o=gr(os.current),gr(ln.current),Fo(i)){if(l=i.stateNode,o=i.memoizedProps,l[an]=i,(h=l.nodeValue!==o)&&(n=St,n!==null))switch(n.tag){case 3:Po(l.nodeValue,o,(n.mode&1)!==0);break;case 5:n.memoizedProps.suppressHydrationWarning!==!0&&Po(l.nodeValue,o,(n.mode&1)!==0)}h&&(i.flags|=4)}else l=(o.nodeType===9?o:o.ownerDocument).createTextNode(l),l[an]=i,i.stateNode=l}return tt(i),null;case 13:if(Ce(Re),l=i.memoizedState,n===null||n.memoizedState!==null&&n.memoizedState.dehydrated!==null){if(Te&&Tt!==null&&(i.mode&1)!==0&&(i.flags&128)===0)Zf(),si(),i.flags|=98560,h=!1;else if(h=Fo(i),l!==null&&l.dehydrated!==null){if(n===null){if(!h)throw Error(r(318));if(h=i.memoizedState,h=h!==null?h.dehydrated:null,!h)throw Error(r(317));h[an]=i}else si(),(i.flags&128)===0&&(i.memoizedState=null),i.flags|=4;tt(i),h=!1}else qt!==null&&(ic(qt),qt=null),h=!0;if(!h)return i.flags&65536?i:null}return(i.flags&128)!==0?(i.lanes=o,i):(l=l!==null,l!==(n!==null&&n.memoizedState!==null)&&l&&(i.child.flags|=8192,(i.mode&1)!==0&&(n===null||(Re.current&1)!==0?Ve===0&&(Ve=3):ac())),i.updateQueue!==null&&(i.flags|=4),tt(i),null);case 4:return ui(),Ku(n,i),n===null&&Zi(i.stateNode.containerInfo),tt(i),null;case 10:return ku(i.type._context),tt(i),null;case 17:return ht(i.type)&&Oo(),tt(i),null;case 19:if(Ce(Re),h=i.memoizedState,h===null)return tt(i),null;if(l=(i.flags&128)!==0,m=h.rendering,m===null)if(l)ds(h,!1);else{if(Ve!==0||n!==null&&(n.flags&128)!==0)for(n=i.child;n!==null;){if(m=Ho(n),m!==null){for(i.flags|=128,ds(h,!1),l=m.updateQueue,l!==null&&(i.updateQueue=l,i.flags|=4),i.subtreeFlags=0,l=o,o=i.child;o!==null;)h=o,n=l,h.flags&=14680066,m=h.alternate,m===null?(h.childLanes=0,h.lanes=n,h.child=null,h.subtreeFlags=0,h.memoizedProps=null,h.memoizedState=null,h.updateQueue=null,h.dependencies=null,h.stateNode=null):(h.childLanes=m.childLanes,h.lanes=m.lanes,h.child=m.child,h.subtreeFlags=0,h.deletions=null,h.memoizedProps=m.memoizedProps,h.memoizedState=m.memoizedState,h.updateQueue=m.updateQueue,h.type=m.type,n=m.dependencies,h.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),o=o.sibling;return ve(Re,Re.current&1|2),i.child}n=n.sibling}h.tail!==null&&De()>fi&&(i.flags|=128,l=!0,ds(h,!1),i.lanes=4194304)}else{if(!l)if(n=Ho(m),n!==null){if(i.flags|=128,l=!0,o=n.updateQueue,o!==null&&(i.updateQueue=o,i.flags|=4),ds(h,!0),h.tail===null&&h.tailMode==="hidden"&&!m.alternate&&!Te)return tt(i),null}else 2*De()-h.renderingStartTime>fi&&o!==1073741824&&(i.flags|=128,l=!0,ds(h,!1),i.lanes=4194304);h.isBackwards?(m.sibling=i.child,i.child=m):(o=h.last,o!==null?o.sibling=m:i.child=m,h.last=m)}return h.tail!==null?(i=h.tail,h.rendering=i,h.tail=i.sibling,h.renderingStartTime=De(),i.sibling=null,o=Re.current,ve(Re,l?o&1|2:o&1),i):(tt(i),null);case 22:case 23:return oc(),l=i.memoizedState!==null,n!==null&&n.memoizedState!==null!==l&&(i.flags|=8192),l&&(i.mode&1)!==0?(It&1073741824)!==0&&(tt(i),i.subtreeFlags&6&&(i.flags|=8192)):tt(i),null;case 24:return null;case 25:return null}throw Error(r(156,i.tag))}function C0(n,i){switch(mu(i),i.tag){case 1:return ht(i.type)&&Oo(),n=i.flags,n&65536?(i.flags=n&-65537|128,i):null;case 3:return ui(),Ce(dt),Ce(Ze),Ru(),n=i.flags,(n&65536)!==0&&(n&128)===0?(i.flags=n&-65537|128,i):null;case 5:return Iu(i),null;case 13:if(Ce(Re),n=i.memoizedState,n!==null&&n.dehydrated!==null){if(i.alternate===null)throw Error(r(340));si()}return n=i.flags,n&65536?(i.flags=n&-65537|128,i):null;case 19:return Ce(Re),null;case 4:return ui(),null;case 10:return ku(i.type._context),null;case 22:case 23:return oc(),null;case 24:return null;default:return null}}var Jo=!1,nt=!1,S0=typeof WeakSet=="function"?WeakSet:Set,B=null;function di(n,i){var o=n.ref;if(o!==null)if(typeof o=="function")try{o(null)}catch(l){Oe(n,i,l)}else o.current=null}function Gu(n,i,o){try{o()}catch(l){Oe(n,i,l)}}var Xp=!1;function T0(n,i){if(ou=yo,n=Pf(),Jl(n)){if("selectionStart"in n)var o={start:n.selectionStart,end:n.selectionEnd};else e:{o=(o=n.ownerDocument)&&o.defaultView||window;var l=o.getSelection&&o.getSelection();if(l&&l.rangeCount!==0){o=l.anchorNode;var d=l.anchorOffset,h=l.focusNode;l=l.focusOffset;try{o.nodeType,h.nodeType}catch{o=null;break e}var m=0,_=-1,k=-1,I=0,A=0,O=n,R=null;t:for(;;){for(var F;O!==o||d!==0&&O.nodeType!==3||(_=m+d),O!==h||l!==0&&O.nodeType!==3||(k=m+l),O.nodeType===3&&(m+=O.nodeValue.length),(F=O.firstChild)!==null;)R=O,O=F;for(;;){if(O===n)break t;if(R===o&&++I===d&&(_=m),R===h&&++A===l&&(k=m),(F=O.nextSibling)!==null)break;O=R,R=O.parentNode}O=F}o=_===-1||k===-1?null:{start:_,end:k}}else o=null}o=o||{start:0,end:0}}else o=null;for(au={focusedElem:n,selectionRange:o},yo=!1,B=i;B!==null;)if(i=B,n=i.child,(i.subtreeFlags&1028)!==0&&n!==null)n.return=i,B=n;else for(;B!==null;){i=B;try{var j=i.alternate;if((i.flags&1024)!==0)switch(i.tag){case 0:case 11:case 15:break;case 1:if(j!==null){var H=j.memoizedProps,Le=j.memoizedState,S=i.stateNode,E=S.getSnapshotBeforeUpdate(i.elementType===i.type?H:Kt(i.type,H),Le);S.__reactInternalSnapshotBeforeUpdate=E}break;case 3:var T=i.stateNode.containerInfo;T.nodeType===1?T.textContent="":T.nodeType===9&&T.documentElement&&T.removeChild(T.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(r(163))}}catch(b){Oe(i,i.return,b)}if(n=i.sibling,n!==null){n.return=i.return,B=n;break}B=i.return}return j=Xp,Xp=!1,j}function hs(n,i,o){var l=i.updateQueue;if(l=l!==null?l.lastEffect:null,l!==null){var d=l=l.next;do{if((d.tag&n)===n){var h=d.destroy;d.destroy=void 0,h!==void 0&&Gu(i,o,h)}d=d.next}while(d!==l)}}function Zo(n,i){if(i=i.updateQueue,i=i!==null?i.lastEffect:null,i!==null){var o=i=i.next;do{if((o.tag&n)===n){var l=o.create;o.destroy=l()}o=o.next}while(o!==i)}}function Qu(n){var i=n.ref;if(i!==null){var o=n.stateNode;switch(n.tag){case 5:n=o;break;default:n=o}typeof i=="function"?i(n):i.current=n}}function Jp(n){var i=n.alternate;i!==null&&(n.alternate=null,Jp(i)),n.child=null,n.deletions=null,n.sibling=null,n.tag===5&&(i=n.stateNode,i!==null&&(delete i[an],delete i[ts],delete i[du],delete i[a0],delete i[l0])),n.stateNode=null,n.return=null,n.dependencies=null,n.memoizedProps=null,n.memoizedState=null,n.pendingProps=null,n.stateNode=null,n.updateQueue=null}function Zp(n){return n.tag===5||n.tag===3||n.tag===4}function em(n){e:for(;;){for(;n.sibling===null;){if(n.return===null||Zp(n.return))return null;n=n.return}for(n.sibling.return=n.return,n=n.sibling;n.tag!==5&&n.tag!==6&&n.tag!==18;){if(n.flags&2||n.child===null||n.tag===4)continue e;n.child.return=n,n=n.child}if(!(n.flags&2))return n.stateNode}}function Yu(n,i,o){var l=n.tag;if(l===5||l===6)n=n.stateNode,i?o.nodeType===8?o.parentNode.insertBefore(n,i):o.insertBefore(n,i):(o.nodeType===8?(i=o.parentNode,i.insertBefore(n,o)):(i=o,i.appendChild(n)),o=o._reactRootContainer,o!=null||i.onclick!==null||(i.onclick=Ao));else if(l!==4&&(n=n.child,n!==null))for(Yu(n,i,o),n=n.sibling;n!==null;)Yu(n,i,o),n=n.sibling}function Xu(n,i,o){var l=n.tag;if(l===5||l===6)n=n.stateNode,i?o.insertBefore(n,i):o.appendChild(n);else if(l!==4&&(n=n.child,n!==null))for(Xu(n,i,o),n=n.sibling;n!==null;)Xu(n,i,o),n=n.sibling}var Xe=null,Gt=!1;function jn(n,i,o){for(o=o.child;o!==null;)tm(n,i,o),o=o.sibling}function tm(n,i,o){if(on&&typeof on.onCommitFiberUnmount=="function")try{on.onCommitFiberUnmount(ho,o)}catch{}switch(o.tag){case 5:nt||di(o,i);case 6:var l=Xe,d=Gt;Xe=null,jn(n,i,o),Xe=l,Gt=d,Xe!==null&&(Gt?(n=Xe,o=o.stateNode,n.nodeType===8?n.parentNode.removeChild(o):n.removeChild(o)):Xe.removeChild(o.stateNode));break;case 18:Xe!==null&&(Gt?(n=Xe,o=o.stateNode,n.nodeType===8?cu(n.parentNode,o):n.nodeType===1&&cu(n,o),Wi(n)):cu(Xe,o.stateNode));break;case 4:l=Xe,d=Gt,Xe=o.stateNode.containerInfo,Gt=!0,jn(n,i,o),Xe=l,Gt=d;break;case 0:case 11:case 14:case 15:if(!nt&&(l=o.updateQueue,l!==null&&(l=l.lastEffect,l!==null))){d=l=l.next;do{var h=d,m=h.destroy;h=h.tag,m!==void 0&&((h&2)!==0||(h&4)!==0)&&Gu(o,i,m),d=d.next}while(d!==l)}jn(n,i,o);break;case 1:if(!nt&&(di(o,i),l=o.stateNode,typeof l.componentWillUnmount=="function"))try{l.props=o.memoizedProps,l.state=o.memoizedState,l.componentWillUnmount()}catch(_){Oe(o,i,_)}jn(n,i,o);break;case 21:jn(n,i,o);break;case 22:o.mode&1?(nt=(l=nt)||o.memoizedState!==null,jn(n,i,o),nt=l):jn(n,i,o);break;default:jn(n,i,o)}}function nm(n){var i=n.updateQueue;if(i!==null){n.updateQueue=null;var o=n.stateNode;o===null&&(o=n.stateNode=new S0),i.forEach(function(l){var d=b0.bind(null,n,l);o.has(l)||(o.add(l),l.then(d,d))})}}function Qt(n,i){var o=i.deletions;if(o!==null)for(var l=0;l<o.length;l++){var d=o[l];try{var h=n,m=i,_=m;e:for(;_!==null;){switch(_.tag){case 5:Xe=_.stateNode,Gt=!1;break e;case 3:Xe=_.stateNode.containerInfo,Gt=!0;break e;case 4:Xe=_.stateNode.containerInfo,Gt=!0;break e}_=_.return}if(Xe===null)throw Error(r(160));tm(h,m,d),Xe=null,Gt=!1;var k=d.alternate;k!==null&&(k.return=null),d.return=null}catch(I){Oe(d,i,I)}}if(i.subtreeFlags&12854)for(i=i.child;i!==null;)rm(i,n),i=i.sibling}function rm(n,i){var o=n.alternate,l=n.flags;switch(n.tag){case 0:case 11:case 14:case 15:if(Qt(i,n),cn(n),l&4){try{hs(3,n,n.return),Zo(3,n)}catch(H){Oe(n,n.return,H)}try{hs(5,n,n.return)}catch(H){Oe(n,n.return,H)}}break;case 1:Qt(i,n),cn(n),l&512&&o!==null&&di(o,o.return);break;case 5:if(Qt(i,n),cn(n),l&512&&o!==null&&di(o,o.return),n.flags&32){var d=n.stateNode;try{Mi(d,"")}catch(H){Oe(n,n.return,H)}}if(l&4&&(d=n.stateNode,d!=null)){var h=n.memoizedProps,m=o!==null?o.memoizedProps:h,_=n.type,k=n.updateQueue;if(n.updateQueue=null,k!==null)try{_==="input"&&h.type==="radio"&&h.name!=null&&Ah(d,h),Rl(_,m);var I=Rl(_,h);for(m=0;m<k.length;m+=2){var A=k[m],O=k[m+1];A==="style"?Uh(d,O):A==="dangerouslySetInnerHTML"?Lh(d,O):A==="children"?Mi(d,O):re(d,A,O,I)}switch(_){case"input":Cl(d,h);break;case"textarea":Mh(d,h);break;case"select":var R=d._wrapperState.wasMultiple;d._wrapperState.wasMultiple=!!h.multiple;var F=h.value;F!=null?Wr(d,!!h.multiple,F,!1):R!==!!h.multiple&&(h.defaultValue!=null?Wr(d,!!h.multiple,h.defaultValue,!0):Wr(d,!!h.multiple,h.multiple?[]:"",!1))}d[ts]=h}catch(H){Oe(n,n.return,H)}}break;case 6:if(Qt(i,n),cn(n),l&4){if(n.stateNode===null)throw Error(r(162));d=n.stateNode,h=n.memoizedProps;try{d.nodeValue=h}catch(H){Oe(n,n.return,H)}}break;case 3:if(Qt(i,n),cn(n),l&4&&o!==null&&o.memoizedState.isDehydrated)try{Wi(i.containerInfo)}catch(H){Oe(n,n.return,H)}break;case 4:Qt(i,n),cn(n);break;case 13:Qt(i,n),cn(n),d=n.child,d.flags&8192&&(h=d.memoizedState!==null,d.stateNode.isHidden=h,!h||d.alternate!==null&&d.alternate.memoizedState!==null||(ec=De())),l&4&&nm(n);break;case 22:if(A=o!==null&&o.memoizedState!==null,n.mode&1?(nt=(I=nt)||A,Qt(i,n),nt=I):Qt(i,n),cn(n),l&8192){if(I=n.memoizedState!==null,(n.stateNode.isHidden=I)&&!A&&(n.mode&1)!==0)for(B=n,A=n.child;A!==null;){for(O=B=A;B!==null;){switch(R=B,F=R.child,R.tag){case 0:case 11:case 14:case 15:hs(4,R,R.return);break;case 1:di(R,R.return);var j=R.stateNode;if(typeof j.componentWillUnmount=="function"){l=R,o=R.return;try{i=l,j.props=i.memoizedProps,j.state=i.memoizedState,j.componentWillUnmount()}catch(H){Oe(l,o,H)}}break;case 5:di(R,R.return);break;case 22:if(R.memoizedState!==null){om(O);continue}}F!==null?(F.return=R,B=F):om(O)}A=A.sibling}e:for(A=null,O=n;;){if(O.tag===5){if(A===null){A=O;try{d=O.stateNode,I?(h=d.style,typeof h.setProperty=="function"?h.setProperty("display","none","important"):h.display="none"):(_=O.stateNode,k=O.memoizedProps.style,m=k!=null&&k.hasOwnProperty("display")?k.display:null,_.style.display=Fh("display",m))}catch(H){Oe(n,n.return,H)}}}else if(O.tag===6){if(A===null)try{O.stateNode.nodeValue=I?"":O.memoizedProps}catch(H){Oe(n,n.return,H)}}else if((O.tag!==22&&O.tag!==23||O.memoizedState===null||O===n)&&O.child!==null){O.child.return=O,O=O.child;continue}if(O===n)break e;for(;O.sibling===null;){if(O.return===null||O.return===n)break e;A===O&&(A=null),O=O.return}A===O&&(A=null),O.sibling.return=O.return,O=O.sibling}}break;case 19:Qt(i,n),cn(n),l&4&&nm(n);break;case 21:break;default:Qt(i,n),cn(n)}}function cn(n){var i=n.flags;if(i&2){try{e:{for(var o=n.return;o!==null;){if(Zp(o)){var l=o;break e}o=o.return}throw Error(r(160))}switch(l.tag){case 5:var d=l.stateNode;l.flags&32&&(Mi(d,""),l.flags&=-33);var h=em(n);Xu(n,h,d);break;case 3:case 4:var m=l.stateNode.containerInfo,_=em(n);Yu(n,_,m);break;default:throw Error(r(161))}}catch(k){Oe(n,n.return,k)}n.flags&=-3}i&4096&&(n.flags&=-4097)}function I0(n,i,o){B=n,im(n)}function im(n,i,o){for(var l=(n.mode&1)!==0;B!==null;){var d=B,h=d.child;if(d.tag===22&&l){var m=d.memoizedState!==null||Jo;if(!m){var _=d.alternate,k=_!==null&&_.memoizedState!==null||nt;_=Jo;var I=nt;if(Jo=m,(nt=k)&&!I)for(B=d;B!==null;)m=B,k=m.child,m.tag===22&&m.memoizedState!==null?am(d):k!==null?(k.return=m,B=k):am(d);for(;h!==null;)B=h,im(h),h=h.sibling;B=d,Jo=_,nt=I}sm(n)}else(d.subtreeFlags&8772)!==0&&h!==null?(h.return=d,B=h):sm(n)}}function sm(n){for(;B!==null;){var i=B;if((i.flags&8772)!==0){var o=i.alternate;try{if((i.flags&8772)!==0)switch(i.tag){case 0:case 11:case 15:nt||Zo(5,i);break;case 1:var l=i.stateNode;if(i.flags&4&&!nt)if(o===null)l.componentDidMount();else{var d=i.elementType===i.type?o.memoizedProps:Kt(i.type,o.memoizedProps);l.componentDidUpdate(d,o.memoizedState,l.__reactInternalSnapshotBeforeUpdate)}var h=i.updateQueue;h!==null&&op(i,h,l);break;case 3:var m=i.updateQueue;if(m!==null){if(o=null,i.child!==null)switch(i.child.tag){case 5:o=i.child.stateNode;break;case 1:o=i.child.stateNode}op(i,m,o)}break;case 5:var _=i.stateNode;if(o===null&&i.flags&4){o=_;var k=i.memoizedProps;switch(i.type){case"button":case"input":case"select":case"textarea":k.autoFocus&&o.focus();break;case"img":k.src&&(o.src=k.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(i.memoizedState===null){var I=i.alternate;if(I!==null){var A=I.memoizedState;if(A!==null){var O=A.dehydrated;O!==null&&Wi(O)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(r(163))}nt||i.flags&512&&Qu(i)}catch(R){Oe(i,i.return,R)}}if(i===n){B=null;break}if(o=i.sibling,o!==null){o.return=i.return,B=o;break}B=i.return}}function om(n){for(;B!==null;){var i=B;if(i===n){B=null;break}var o=i.sibling;if(o!==null){o.return=i.return,B=o;break}B=i.return}}function am(n){for(;B!==null;){var i=B;try{switch(i.tag){case 0:case 11:case 15:var o=i.return;try{Zo(4,i)}catch(k){Oe(i,o,k)}break;case 1:var l=i.stateNode;if(typeof l.componentDidMount=="function"){var d=i.return;try{l.componentDidMount()}catch(k){Oe(i,d,k)}}var h=i.return;try{Qu(i)}catch(k){Oe(i,h,k)}break;case 5:var m=i.return;try{Qu(i)}catch(k){Oe(i,m,k)}}}catch(k){Oe(i,i.return,k)}if(i===n){B=null;break}var _=i.sibling;if(_!==null){_.return=i.return,B=_;break}B=i.return}}var N0=Math.ceil,ea=Z.ReactCurrentDispatcher,Ju=Z.ReactCurrentOwner,Dt=Z.ReactCurrentBatchConfig,ie=0,$e=null,Fe=null,Je=0,It=0,hi=Fn(0),Ve=0,fs=null,yr=0,ta=0,Zu=0,ps=null,pt=null,ec=0,fi=1/0,En=null,na=!1,tc=null,Hn=null,ra=!1,Wn=null,ia=0,ms=0,nc=null,sa=-1,oa=0;function ot(){return(ie&6)!==0?De():sa!==-1?sa:sa=De()}function $n(n){return(n.mode&1)===0?1:(ie&2)!==0&&Je!==0?Je&-Je:c0.transition!==null?(oa===0&&(oa=Zh()),oa):(n=pe,n!==0||(n=window.event,n=n===void 0?16:uf(n.type)),n)}function Yt(n,i,o,l){if(50<ms)throw ms=0,nc=null,Error(r(185));zi(n,o,l),((ie&2)===0||n!==$e)&&(n===$e&&((ie&2)===0&&(ta|=o),Ve===4&&qn(n,Je)),mt(n,l),o===1&&ie===0&&(i.mode&1)===0&&(fi=De()+500,bo&&zn()))}function mt(n,i){var o=n.callbackNode;c1(n,i);var l=mo(n,n===$e?Je:0);if(l===0)o!==null&&Yh(o),n.callbackNode=null,n.callbackPriority=0;else if(i=l&-l,n.callbackPriority!==i){if(o!=null&&Yh(o),i===1)n.tag===0?u0(um.bind(null,n)):Gf(um.bind(null,n)),s0(function(){(ie&6)===0&&zn()}),o=null;else{switch(ef(l)){case 1:o=Dl;break;case 4:o=Xh;break;case 16:o=co;break;case 536870912:o=Jh;break;default:o=co}o=_m(o,lm.bind(null,n))}n.callbackPriority=i,n.callbackNode=o}}function lm(n,i){if(sa=-1,oa=0,(ie&6)!==0)throw Error(r(327));var o=n.callbackNode;if(pi()&&n.callbackNode!==o)return null;var l=mo(n,n===$e?Je:0);if(l===0)return null;if((l&30)!==0||(l&n.expiredLanes)!==0||i)i=aa(n,l);else{i=l;var d=ie;ie|=2;var h=dm();($e!==n||Je!==i)&&(En=null,fi=De()+500,wr(n,i));do try{A0();break}catch(_){cm(n,_)}while(!0);wu(),ea.current=h,ie=d,Fe!==null?i=0:($e=null,Je=0,i=Ve)}if(i!==0){if(i===2&&(d=Ll(n),d!==0&&(l=d,i=rc(n,d))),i===1)throw o=fs,wr(n,0),qn(n,l),mt(n,De()),o;if(i===6)qn(n,l);else{if(d=n.current.alternate,(l&30)===0&&!R0(d)&&(i=aa(n,l),i===2&&(h=Ll(n),h!==0&&(l=h,i=rc(n,h))),i===1))throw o=fs,wr(n,0),qn(n,l),mt(n,De()),o;switch(n.finishedWork=d,n.finishedLanes=l,i){case 0:case 1:throw Error(r(345));case 2:kr(n,pt,En);break;case 3:if(qn(n,l),(l&130023424)===l&&(i=ec+500-De(),10<i)){if(mo(n,0)!==0)break;if(d=n.suspendedLanes,(d&l)!==l){ot(),n.pingedLanes|=n.suspendedLanes&d;break}n.timeoutHandle=uu(kr.bind(null,n,pt,En),i);break}kr(n,pt,En);break;case 4:if(qn(n,l),(l&4194240)===l)break;for(i=n.eventTimes,d=-1;0<l;){var m=31-Wt(l);h=1<<m,m=i[m],m>d&&(d=m),l&=~h}if(l=d,l=De()-l,l=(120>l?120:480>l?480:1080>l?1080:1920>l?1920:3e3>l?3e3:4320>l?4320:1960*N0(l/1960))-l,10<l){n.timeoutHandle=uu(kr.bind(null,n,pt,En),l);break}kr(n,pt,En);break;case 5:kr(n,pt,En);break;default:throw Error(r(329))}}}return mt(n,De()),n.callbackNode===o?lm.bind(null,n):null}function rc(n,i){var o=ps;return n.current.memoizedState.isDehydrated&&(wr(n,i).flags|=256),n=aa(n,i),n!==2&&(i=pt,pt=o,i!==null&&ic(i)),n}function ic(n){pt===null?pt=n:pt.push.apply(pt,n)}function R0(n){for(var i=n;;){if(i.flags&16384){var o=i.updateQueue;if(o!==null&&(o=o.stores,o!==null))for(var l=0;l<o.length;l++){var d=o[l],h=d.getSnapshot;d=d.value;try{if(!$t(h(),d))return!1}catch{return!1}}}if(o=i.child,i.subtreeFlags&16384&&o!==null)o.return=i,i=o;else{if(i===n)break;for(;i.sibling===null;){if(i.return===null||i.return===n)return!0;i=i.return}i.sibling.return=i.return,i=i.sibling}}return!0}function qn(n,i){for(i&=~Zu,i&=~ta,n.suspendedLanes|=i,n.pingedLanes&=~i,n=n.expirationTimes;0<i;){var o=31-Wt(i),l=1<<o;n[o]=-1,i&=~l}}function um(n){if((ie&6)!==0)throw Error(r(327));pi();var i=mo(n,0);if((i&1)===0)return mt(n,De()),null;var o=aa(n,i);if(n.tag!==0&&o===2){var l=Ll(n);l!==0&&(i=l,o=rc(n,l))}if(o===1)throw o=fs,wr(n,0),qn(n,i),mt(n,De()),o;if(o===6)throw Error(r(345));return n.finishedWork=n.current.alternate,n.finishedLanes=i,kr(n,pt,En),mt(n,De()),null}function sc(n,i){var o=ie;ie|=1;try{return n(i)}finally{ie=o,ie===0&&(fi=De()+500,bo&&zn())}}function vr(n){Wn!==null&&Wn.tag===0&&(ie&6)===0&&pi();var i=ie;ie|=1;var o=Dt.transition,l=pe;try{if(Dt.transition=null,pe=1,n)return n()}finally{pe=l,Dt.transition=o,ie=i,(ie&6)===0&&zn()}}function oc(){It=hi.current,Ce(hi)}function wr(n,i){n.finishedWork=null,n.finishedLanes=0;var o=n.timeoutHandle;if(o!==-1&&(n.timeoutHandle=-1,i0(o)),Fe!==null)for(o=Fe.return;o!==null;){var l=o;switch(mu(l),l.tag){case 1:l=l.type.childContextTypes,l!=null&&Oo();break;case 3:ui(),Ce(dt),Ce(Ze),Ru();break;case 5:Iu(l);break;case 4:ui();break;case 13:Ce(Re);break;case 19:Ce(Re);break;case 10:ku(l.type._context);break;case 22:case 23:oc()}o=o.return}if($e=n,Fe=n=Kn(n.current,null),Je=It=i,Ve=0,fs=null,Zu=ta=yr=0,pt=ps=null,mr!==null){for(i=0;i<mr.length;i++)if(o=mr[i],l=o.interleaved,l!==null){o.interleaved=null;var d=l.next,h=o.pending;if(h!==null){var m=h.next;h.next=d,l.next=m}o.pending=l}mr=null}return n}function cm(n,i){do{var o=Fe;try{if(wu(),Wo.current=Go,$o){for(var l=Pe.memoizedState;l!==null;){var d=l.queue;d!==null&&(d.pending=null),l=l.next}$o=!1}if(_r=0,We=Be=Pe=null,as=!1,ls=0,Ju.current=null,o===null||o.return===null){Ve=1,fs=i,Fe=null;break}e:{var h=n,m=o.return,_=o,k=i;if(i=Je,_.flags|=32768,k!==null&&typeof k=="object"&&typeof k.then=="function"){var I=k,A=_,O=A.tag;if((A.mode&1)===0&&(O===0||O===11||O===15)){var R=A.alternate;R?(A.updateQueue=R.updateQueue,A.memoizedState=R.memoizedState,A.lanes=R.lanes):(A.updateQueue=null,A.memoizedState=null)}var F=Dp(m);if(F!==null){F.flags&=-257,Lp(F,m,_,h,i),F.mode&1&&bp(h,I,i),i=F,k=I;var j=i.updateQueue;if(j===null){var H=new Set;H.add(k),i.updateQueue=H}else j.add(k);break e}else{if((i&1)===0){bp(h,I,i),ac();break e}k=Error(r(426))}}else if(Te&&_.mode&1){var Le=Dp(m);if(Le!==null){(Le.flags&65536)===0&&(Le.flags|=256),Lp(Le,m,_,h,i),yu(ci(k,_));break e}}h=k=ci(k,_),Ve!==4&&(Ve=2),ps===null?ps=[h]:ps.push(h),h=m;do{switch(h.tag){case 3:h.flags|=65536,i&=-i,h.lanes|=i;var S=Op(h,k,i);sp(h,S);break e;case 1:_=k;var E=h.type,T=h.stateNode;if((h.flags&128)===0&&(typeof E.getDerivedStateFromError=="function"||T!==null&&typeof T.componentDidCatch=="function"&&(Hn===null||!Hn.has(T)))){h.flags|=65536,i&=-i,h.lanes|=i;var b=Mp(h,_,i);sp(h,b);break e}}h=h.return}while(h!==null)}fm(o)}catch(W){i=W,Fe===o&&o!==null&&(Fe=o=o.return);continue}break}while(!0)}function dm(){var n=ea.current;return ea.current=Go,n===null?Go:n}function ac(){(Ve===0||Ve===3||Ve===2)&&(Ve=4),$e===null||(yr&268435455)===0&&(ta&268435455)===0||qn($e,Je)}function aa(n,i){var o=ie;ie|=2;var l=dm();($e!==n||Je!==i)&&(En=null,wr(n,i));do try{P0();break}catch(d){cm(n,d)}while(!0);if(wu(),ie=o,ea.current=l,Fe!==null)throw Error(r(261));return $e=null,Je=0,Ve}function P0(){for(;Fe!==null;)hm(Fe)}function A0(){for(;Fe!==null&&!t1();)hm(Fe)}function hm(n){var i=gm(n.alternate,n,It);n.memoizedProps=n.pendingProps,i===null?fm(n):Fe=i,Ju.current=null}function fm(n){var i=n;do{var o=i.alternate;if(n=i.return,(i.flags&32768)===0){if(o=E0(o,i,It),o!==null){Fe=o;return}}else{if(o=C0(o,i),o!==null){o.flags&=32767,Fe=o;return}if(n!==null)n.flags|=32768,n.subtreeFlags=0,n.deletions=null;else{Ve=6,Fe=null;return}}if(i=i.sibling,i!==null){Fe=i;return}Fe=i=n}while(i!==null);Ve===0&&(Ve=5)}function kr(n,i,o){var l=pe,d=Dt.transition;try{Dt.transition=null,pe=1,x0(n,i,o,l)}finally{Dt.transition=d,pe=l}return null}function x0(n,i,o,l){do pi();while(Wn!==null);if((ie&6)!==0)throw Error(r(327));o=n.finishedWork;var d=n.finishedLanes;if(o===null)return null;if(n.finishedWork=null,n.finishedLanes=0,o===n.current)throw Error(r(177));n.callbackNode=null,n.callbackPriority=0;var h=o.lanes|o.childLanes;if(d1(n,h),n===$e&&(Fe=$e=null,Je=0),(o.subtreeFlags&2064)===0&&(o.flags&2064)===0||ra||(ra=!0,_m(co,function(){return pi(),null})),h=(o.flags&15990)!==0,(o.subtreeFlags&15990)!==0||h){h=Dt.transition,Dt.transition=null;var m=pe;pe=1;var _=ie;ie|=4,Ju.current=null,T0(n,o),rm(o,n),X1(au),yo=!!ou,au=ou=null,n.current=o,I0(o),n1(),ie=_,pe=m,Dt.transition=h}else n.current=o;if(ra&&(ra=!1,Wn=n,ia=d),h=n.pendingLanes,h===0&&(Hn=null),s1(o.stateNode),mt(n,De()),i!==null)for(l=n.onRecoverableError,o=0;o<i.length;o++)d=i[o],l(d.value,{componentStack:d.stack,digest:d.digest});if(na)throw na=!1,n=tc,tc=null,n;return(ia&1)!==0&&n.tag!==0&&pi(),h=n.pendingLanes,(h&1)!==0?n===nc?ms++:(ms=0,nc=n):ms=0,zn(),null}function pi(){if(Wn!==null){var n=ef(ia),i=Dt.transition,o=pe;try{if(Dt.transition=null,pe=16>n?16:n,Wn===null)var l=!1;else{if(n=Wn,Wn=null,ia=0,(ie&6)!==0)throw Error(r(331));var d=ie;for(ie|=4,B=n.current;B!==null;){var h=B,m=h.child;if((B.flags&16)!==0){var _=h.deletions;if(_!==null){for(var k=0;k<_.length;k++){var I=_[k];for(B=I;B!==null;){var A=B;switch(A.tag){case 0:case 11:case 15:hs(8,A,h)}var O=A.child;if(O!==null)O.return=A,B=O;else for(;B!==null;){A=B;var R=A.sibling,F=A.return;if(Jp(A),A===I){B=null;break}if(R!==null){R.return=F,B=R;break}B=F}}}var j=h.alternate;if(j!==null){var H=j.child;if(H!==null){j.child=null;do{var Le=H.sibling;H.sibling=null,H=Le}while(H!==null)}}B=h}}if((h.subtreeFlags&2064)!==0&&m!==null)m.return=h,B=m;else e:for(;B!==null;){if(h=B,(h.flags&2048)!==0)switch(h.tag){case 0:case 11:case 15:hs(9,h,h.return)}var S=h.sibling;if(S!==null){S.return=h.return,B=S;break e}B=h.return}}var E=n.current;for(B=E;B!==null;){m=B;var T=m.child;if((m.subtreeFlags&2064)!==0&&T!==null)T.return=m,B=T;else e:for(m=E;B!==null;){if(_=B,(_.flags&2048)!==0)try{switch(_.tag){case 0:case 11:case 15:Zo(9,_)}}catch(W){Oe(_,_.return,W)}if(_===m){B=null;break e}var b=_.sibling;if(b!==null){b.return=_.return,B=b;break e}B=_.return}}if(ie=d,zn(),on&&typeof on.onPostCommitFiberRoot=="function")try{on.onPostCommitFiberRoot(ho,n)}catch{}l=!0}return l}finally{pe=o,Dt.transition=i}}return!1}function pm(n,i,o){i=ci(o,i),i=Op(n,i,1),n=Vn(n,i,1),i=ot(),n!==null&&(zi(n,1,i),mt(n,i))}function Oe(n,i,o){if(n.tag===3)pm(n,n,o);else for(;i!==null;){if(i.tag===3){pm(i,n,o);break}else if(i.tag===1){var l=i.stateNode;if(typeof i.type.getDerivedStateFromError=="function"||typeof l.componentDidCatch=="function"&&(Hn===null||!Hn.has(l))){n=ci(o,n),n=Mp(i,n,1),i=Vn(i,n,1),n=ot(),i!==null&&(zi(i,1,n),mt(i,n));break}}i=i.return}}function O0(n,i,o){var l=n.pingCache;l!==null&&l.delete(i),i=ot(),n.pingedLanes|=n.suspendedLanes&o,$e===n&&(Je&o)===o&&(Ve===4||Ve===3&&(Je&130023424)===Je&&500>De()-ec?wr(n,0):Zu|=o),mt(n,i)}function mm(n,i){i===0&&((n.mode&1)===0?i=1:(i=po,po<<=1,(po&130023424)===0&&(po=4194304)));var o=ot();n=vn(n,i),n!==null&&(zi(n,i,o),mt(n,o))}function M0(n){var i=n.memoizedState,o=0;i!==null&&(o=i.retryLane),mm(n,o)}function b0(n,i){var o=0;switch(n.tag){case 13:var l=n.stateNode,d=n.memoizedState;d!==null&&(o=d.retryLane);break;case 19:l=n.stateNode;break;default:throw Error(r(314))}l!==null&&l.delete(i),mm(n,o)}var gm;gm=function(n,i,o){if(n!==null)if(n.memoizedProps!==i.pendingProps||dt.current)ft=!0;else{if((n.lanes&o)===0&&(i.flags&128)===0)return ft=!1,k0(n,i,o);ft=(n.flags&131072)!==0}else ft=!1,Te&&(i.flags&1048576)!==0&&Qf(i,Lo,i.index);switch(i.lanes=0,i.tag){case 2:var l=i.type;Xo(n,i),n=i.pendingProps;var d=ni(i,Ze.current);li(i,o),d=xu(null,i,l,n,d,o);var h=Ou();return i.flags|=1,typeof d=="object"&&d!==null&&typeof d.render=="function"&&d.$$typeof===void 0?(i.tag=1,i.memoizedState=null,i.updateQueue=null,ht(l)?(h=!0,Mo(i)):h=!1,i.memoizedState=d.state!==null&&d.state!==void 0?d.state:null,Su(i),d.updater=Qo,i.stateNode=d,d._reactInternals=i,Uu(i,l,n,o),i=ju(null,i,l,!0,h,o)):(i.tag=0,Te&&h&&pu(i),st(null,i,d,o),i=i.child),i;case 16:l=i.elementType;e:{switch(Xo(n,i),n=i.pendingProps,d=l._init,l=d(l._payload),i.type=l,d=i.tag=L0(l),n=Kt(l,n),d){case 0:i=Vu(null,i,l,n,o);break e;case 1:i=jp(null,i,l,n,o);break e;case 11:i=Fp(null,i,l,n,o);break e;case 14:i=Up(null,i,l,Kt(l.type,n),o);break e}throw Error(r(306,l,""))}return i;case 0:return l=i.type,d=i.pendingProps,d=i.elementType===l?d:Kt(l,d),Vu(n,i,l,d,o);case 1:return l=i.type,d=i.pendingProps,d=i.elementType===l?d:Kt(l,d),jp(n,i,l,d,o);case 3:e:{if(Hp(i),n===null)throw Error(r(387));l=i.pendingProps,h=i.memoizedState,d=h.element,ip(n,i),jo(i,l,null,o);var m=i.memoizedState;if(l=m.element,h.isDehydrated)if(h={element:l,isDehydrated:!1,cache:m.cache,pendingSuspenseBoundaries:m.pendingSuspenseBoundaries,transitions:m.transitions},i.updateQueue.baseState=h,i.memoizedState=h,i.flags&256){d=ci(Error(r(423)),i),i=Wp(n,i,l,o,d);break e}else if(l!==d){d=ci(Error(r(424)),i),i=Wp(n,i,l,o,d);break e}else for(Tt=Ln(i.stateNode.containerInfo.firstChild),St=i,Te=!0,qt=null,o=np(i,null,l,o),i.child=o;o;)o.flags=o.flags&-3|4096,o=o.sibling;else{if(si(),l===d){i=kn(n,i,o);break e}st(n,i,l,o)}i=i.child}return i;case 5:return ap(i),n===null&&_u(i),l=i.type,d=i.pendingProps,h=n!==null?n.memoizedProps:null,m=d.children,lu(l,d)?m=null:h!==null&&lu(l,h)&&(i.flags|=32),Vp(n,i),st(n,i,m,o),i.child;case 6:return n===null&&_u(i),null;case 13:return $p(n,i,o);case 4:return Tu(i,i.stateNode.containerInfo),l=i.pendingProps,n===null?i.child=oi(i,null,l,o):st(n,i,l,o),i.child;case 11:return l=i.type,d=i.pendingProps,d=i.elementType===l?d:Kt(l,d),Fp(n,i,l,d,o);case 7:return st(n,i,i.pendingProps,o),i.child;case 8:return st(n,i,i.pendingProps.children,o),i.child;case 12:return st(n,i,i.pendingProps.children,o),i.child;case 10:e:{if(l=i.type._context,d=i.pendingProps,h=i.memoizedProps,m=d.value,ve(zo,l._currentValue),l._currentValue=m,h!==null)if($t(h.value,m)){if(h.children===d.children&&!dt.current){i=kn(n,i,o);break e}}else for(h=i.child,h!==null&&(h.return=i);h!==null;){var _=h.dependencies;if(_!==null){m=h.child;for(var k=_.firstContext;k!==null;){if(k.context===l){if(h.tag===1){k=wn(-1,o&-o),k.tag=2;var I=h.updateQueue;if(I!==null){I=I.shared;var A=I.pending;A===null?k.next=k:(k.next=A.next,A.next=k),I.pending=k}}h.lanes|=o,k=h.alternate,k!==null&&(k.lanes|=o),Eu(h.return,o,i),_.lanes|=o;break}k=k.next}}else if(h.tag===10)m=h.type===i.type?null:h.child;else if(h.tag===18){if(m=h.return,m===null)throw Error(r(341));m.lanes|=o,_=m.alternate,_!==null&&(_.lanes|=o),Eu(m,o,i),m=h.sibling}else m=h.child;if(m!==null)m.return=h;else for(m=h;m!==null;){if(m===i){m=null;break}if(h=m.sibling,h!==null){h.return=m.return,m=h;break}m=m.return}h=m}st(n,i,d.children,o),i=i.child}return i;case 9:return d=i.type,l=i.pendingProps.children,li(i,o),d=Mt(d),l=l(d),i.flags|=1,st(n,i,l,o),i.child;case 14:return l=i.type,d=Kt(l,i.pendingProps),d=Kt(l.type,d),Up(n,i,l,d,o);case 15:return zp(n,i,i.type,i.pendingProps,o);case 17:return l=i.type,d=i.pendingProps,d=i.elementType===l?d:Kt(l,d),Xo(n,i),i.tag=1,ht(l)?(n=!0,Mo(i)):n=!1,li(i,o),Ap(i,l,d),Uu(i,l,d,o),ju(null,i,l,!0,n,o);case 19:return Kp(n,i,o);case 22:return Bp(n,i,o)}throw Error(r(156,i.tag))};function _m(n,i){return Qh(n,i)}function D0(n,i,o,l){this.tag=n,this.key=o,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=i,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=l,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Lt(n,i,o,l){return new D0(n,i,o,l)}function lc(n){return n=n.prototype,!(!n||!n.isReactComponent)}function L0(n){if(typeof n=="function")return lc(n)?1:0;if(n!=null){if(n=n.$$typeof,n===rn)return 11;if(n===sn)return 14}return 2}function Kn(n,i){var o=n.alternate;return o===null?(o=Lt(n.tag,i,n.key,n.mode),o.elementType=n.elementType,o.type=n.type,o.stateNode=n.stateNode,o.alternate=n,n.alternate=o):(o.pendingProps=i,o.type=n.type,o.flags=0,o.subtreeFlags=0,o.deletions=null),o.flags=n.flags&14680064,o.childLanes=n.childLanes,o.lanes=n.lanes,o.child=n.child,o.memoizedProps=n.memoizedProps,o.memoizedState=n.memoizedState,o.updateQueue=n.updateQueue,i=n.dependencies,o.dependencies=i===null?null:{lanes:i.lanes,firstContext:i.firstContext},o.sibling=n.sibling,o.index=n.index,o.ref=n.ref,o}function la(n,i,o,l,d,h){var m=2;if(l=n,typeof n=="function")lc(n)&&(m=1);else if(typeof n=="string")m=5;else e:switch(n){case ze:return Er(o.children,d,h,i);case He:m=8,d|=8;break;case At:return n=Lt(12,o,i,d|2),n.elementType=At,n.lanes=h,n;case kt:return n=Lt(13,o,i,d),n.elementType=kt,n.lanes=h,n;case Ht:return n=Lt(19,o,i,d),n.elementType=Ht,n.lanes=h,n;case xe:return ua(o,d,h,i);default:if(typeof n=="object"&&n!==null)switch(n.$$typeof){case jt:m=10;break e;case ur:m=9;break e;case rn:m=11;break e;case sn:m=14;break e;case ct:m=16,l=null;break e}throw Error(r(130,n==null?n:typeof n,""))}return i=Lt(m,o,i,d),i.elementType=n,i.type=l,i.lanes=h,i}function Er(n,i,o,l){return n=Lt(7,n,l,i),n.lanes=o,n}function ua(n,i,o,l){return n=Lt(22,n,l,i),n.elementType=xe,n.lanes=o,n.stateNode={isHidden:!1},n}function uc(n,i,o){return n=Lt(6,n,null,i),n.lanes=o,n}function cc(n,i,o){return i=Lt(4,n.children!==null?n.children:[],n.key,i),i.lanes=o,i.stateNode={containerInfo:n.containerInfo,pendingChildren:null,implementation:n.implementation},i}function F0(n,i,o,l,d){this.tag=i,this.containerInfo=n,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Fl(0),this.expirationTimes=Fl(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Fl(0),this.identifierPrefix=l,this.onRecoverableError=d,this.mutableSourceEagerHydrationData=null}function dc(n,i,o,l,d,h,m,_,k){return n=new F0(n,i,o,_,k),i===1?(i=1,h===!0&&(i|=8)):i=0,h=Lt(3,null,null,i),n.current=h,h.stateNode=n,h.memoizedState={element:l,isDehydrated:o,cache:null,transitions:null,pendingSuspenseBoundaries:null},Su(h),n}function U0(n,i,o){var l=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Ne,key:l==null?null:""+l,children:n,containerInfo:i,implementation:o}}function ym(n){if(!n)return Un;n=n._reactInternals;e:{if(cr(n)!==n||n.tag!==1)throw Error(r(170));var i=n;do{switch(i.tag){case 3:i=i.stateNode.context;break e;case 1:if(ht(i.type)){i=i.stateNode.__reactInternalMemoizedMergedChildContext;break e}}i=i.return}while(i!==null);throw Error(r(171))}if(n.tag===1){var o=n.type;if(ht(o))return qf(n,o,i)}return i}function vm(n,i,o,l,d,h,m,_,k){return n=dc(o,l,!0,n,d,h,m,_,k),n.context=ym(null),o=n.current,l=ot(),d=$n(o),h=wn(l,d),h.callback=i??null,Vn(o,h,d),n.current.lanes=d,zi(n,d,l),mt(n,l),n}function ca(n,i,o,l){var d=i.current,h=ot(),m=$n(d);return o=ym(o),i.context===null?i.context=o:i.pendingContext=o,i=wn(h,m),i.payload={element:n},l=l===void 0?null:l,l!==null&&(i.callback=l),n=Vn(d,i,m),n!==null&&(Yt(n,d,m,h),Vo(n,d,m)),m}function da(n){if(n=n.current,!n.child)return null;switch(n.child.tag){case 5:return n.child.stateNode;default:return n.child.stateNode}}function wm(n,i){if(n=n.memoizedState,n!==null&&n.dehydrated!==null){var o=n.retryLane;n.retryLane=o!==0&&o<i?o:i}}function hc(n,i){wm(n,i),(n=n.alternate)&&wm(n,i)}function z0(){return null}var km=typeof reportError=="function"?reportError:function(n){console.error(n)};function fc(n){this._internalRoot=n}ha.prototype.render=fc.prototype.render=function(n){var i=this._internalRoot;if(i===null)throw Error(r(409));ca(n,i,null,null)},ha.prototype.unmount=fc.prototype.unmount=function(){var n=this._internalRoot;if(n!==null){this._internalRoot=null;var i=n.containerInfo;vr(function(){ca(null,n,null,null)}),i[mn]=null}};function ha(n){this._internalRoot=n}ha.prototype.unstable_scheduleHydration=function(n){if(n){var i=rf();n={blockedOn:null,target:n,priority:i};for(var o=0;o<Mn.length&&i!==0&&i<Mn[o].priority;o++);Mn.splice(o,0,n),o===0&&af(n)}};function pc(n){return!(!n||n.nodeType!==1&&n.nodeType!==9&&n.nodeType!==11)}function fa(n){return!(!n||n.nodeType!==1&&n.nodeType!==9&&n.nodeType!==11&&(n.nodeType!==8||n.nodeValue!==" react-mount-point-unstable "))}function Em(){}function B0(n,i,o,l,d){if(d){if(typeof l=="function"){var h=l;l=function(){var I=da(m);h.call(I)}}var m=vm(i,l,n,0,null,!1,!1,"",Em);return n._reactRootContainer=m,n[mn]=m.current,Zi(n.nodeType===8?n.parentNode:n),vr(),m}for(;d=n.lastChild;)n.removeChild(d);if(typeof l=="function"){var _=l;l=function(){var I=da(k);_.call(I)}}var k=dc(n,0,!1,null,null,!1,!1,"",Em);return n._reactRootContainer=k,n[mn]=k.current,Zi(n.nodeType===8?n.parentNode:n),vr(function(){ca(i,k,o,l)}),k}function pa(n,i,o,l,d){var h=o._reactRootContainer;if(h){var m=h;if(typeof d=="function"){var _=d;d=function(){var k=da(m);_.call(k)}}ca(i,m,n,d)}else m=B0(o,i,n,d,l);return da(m)}tf=function(n){switch(n.tag){case 3:var i=n.stateNode;if(i.current.memoizedState.isDehydrated){var o=Ui(i.pendingLanes);o!==0&&(Ul(i,o|1),mt(i,De()),(ie&6)===0&&(fi=De()+500,zn()))}break;case 13:vr(function(){var l=vn(n,1);if(l!==null){var d=ot();Yt(l,n,1,d)}}),hc(n,1)}},zl=function(n){if(n.tag===13){var i=vn(n,134217728);if(i!==null){var o=ot();Yt(i,n,134217728,o)}hc(n,134217728)}},nf=function(n){if(n.tag===13){var i=$n(n),o=vn(n,i);if(o!==null){var l=ot();Yt(o,n,i,l)}hc(n,i)}},rf=function(){return pe},sf=function(n,i){var o=pe;try{return pe=n,i()}finally{pe=o}},xl=function(n,i,o){switch(i){case"input":if(Cl(n,o),i=o.name,o.type==="radio"&&i!=null){for(o=n;o.parentNode;)o=o.parentNode;for(o=o.querySelectorAll("input[name="+JSON.stringify(""+i)+'][type="radio"]'),i=0;i<o.length;i++){var l=o[i];if(l!==n&&l.form===n.form){var d=xo(l);if(!d)throw Error(r(90));Rh(l),Cl(l,d)}}}break;case"textarea":Mh(n,o);break;case"select":i=o.value,i!=null&&Wr(n,!!o.multiple,i,!1)}},jh=sc,Hh=vr;var V0={usingClientEntryPoint:!1,Events:[ns,ei,xo,Bh,Vh,sc]},gs={findFiberByHostInstance:dr,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},j0={bundleType:gs.bundleType,version:gs.version,rendererPackageName:gs.rendererPackageName,rendererConfig:gs.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:Z.ReactCurrentDispatcher,findHostInstanceByFiber:function(n){return n=Kh(n),n===null?null:n.stateNode},findFiberByHostInstance:gs.findFiberByHostInstance||z0,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var ma=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!ma.isDisabled&&ma.supportsFiber)try{ho=ma.inject(j0),on=ma}catch{}}return gt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=V0,gt.createPortal=function(n,i){var o=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!pc(i))throw Error(r(200));return U0(n,i,null,o)},gt.createRoot=function(n,i){if(!pc(n))throw Error(r(299));var o=!1,l="",d=km;return i!=null&&(i.unstable_strictMode===!0&&(o=!0),i.identifierPrefix!==void 0&&(l=i.identifierPrefix),i.onRecoverableError!==void 0&&(d=i.onRecoverableError)),i=dc(n,1,!1,null,null,o,!1,l,d),n[mn]=i.current,Zi(n.nodeType===8?n.parentNode:n),new fc(i)},gt.findDOMNode=function(n){if(n==null)return null;if(n.nodeType===1)return n;var i=n._reactInternals;if(i===void 0)throw typeof n.render=="function"?Error(r(188)):(n=Object.keys(n).join(","),Error(r(268,n)));return n=Kh(i),n=n===null?null:n.stateNode,n},gt.flushSync=function(n){return vr(n)},gt.hydrate=function(n,i,o){if(!fa(i))throw Error(r(200));return pa(null,n,i,!0,o)},gt.hydrateRoot=function(n,i,o){if(!pc(n))throw Error(r(405));var l=o!=null&&o.hydratedSources||null,d=!1,h="",m=km;if(o!=null&&(o.unstable_strictMode===!0&&(d=!0),o.identifierPrefix!==void 0&&(h=o.identifierPrefix),o.onRecoverableError!==void 0&&(m=o.onRecoverableError)),i=vm(i,null,n,1,o??null,d,!1,h,m),n[mn]=i.current,Zi(n),l)for(n=0;n<l.length;n++)o=l[n],d=o._getVersion,d=d(o._source),i.mutableSourceEagerHydrationData==null?i.mutableSourceEagerHydrationData=[o,d]:i.mutableSourceEagerHydrationData.push(o,d);return new ha(i)},gt.render=function(n,i,o){if(!fa(i))throw Error(r(200));return pa(null,n,i,!1,o)},gt.unmountComponentAtNode=function(n){if(!fa(n))throw Error(r(40));return n._reactRootContainer?(vr(function(){pa(null,null,n,!1,function(){n._reactRootContainer=null,n[mn]=null})}),!0):!1},gt.unstable_batchedUpdates=sc,gt.unstable_renderSubtreeIntoContainer=function(n,i,o,l){if(!fa(o))throw Error(r(200));if(n==null||n._reactInternals===void 0)throw Error(r(38));return pa(n,i,o,!1,l)},gt.version="18.3.1-next-f1338f8080-20240426",gt}var Am;function Xg(){if(Am)return _c.exports;Am=1;function t(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(t)}catch(e){console.error(e)}}return t(),_c.exports=Q0(),_c.exports}var xm;function Y0(){if(xm)return ga;xm=1;var t=Xg();return ga.createRoot=t.createRoot,ga.hydrateRoot=t.hydrateRoot,ga}var X0=Y0();const _R=Yg(X0),J0=()=>{};var Om={};/**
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
 */const Jg={NODE_ADMIN:!1,SDK_VERSION:"${JSCORE_VERSION}"};/**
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
 */const M=function(t,e){if(!t)throw Ii(e)},Ii=function(t){return new Error("Firebase Database ("+Jg.SDK_VERSION+") INTERNAL ASSERT FAILED: "+t)};/**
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
 */const Zg=function(t){const e=[];let r=0;for(let s=0;s<t.length;s++){let a=t.charCodeAt(s);a<128?e[r++]=a:a<2048?(e[r++]=a>>6|192,e[r++]=a&63|128):(a&64512)===55296&&s+1<t.length&&(t.charCodeAt(s+1)&64512)===56320?(a=65536+((a&1023)<<10)+(t.charCodeAt(++s)&1023),e[r++]=a>>18|240,e[r++]=a>>12&63|128,e[r++]=a>>6&63|128,e[r++]=a&63|128):(e[r++]=a>>12|224,e[r++]=a>>6&63|128,e[r++]=a&63|128)}return e},Z0=function(t){const e=[];let r=0,s=0;for(;r<t.length;){const a=t[r++];if(a<128)e[s++]=String.fromCharCode(a);else if(a>191&&a<224){const u=t[r++];e[s++]=String.fromCharCode((a&31)<<6|u&63)}else if(a>239&&a<365){const u=t[r++],c=t[r++],f=t[r++],p=((a&7)<<18|(u&63)<<12|(c&63)<<6|f&63)-65536;e[s++]=String.fromCharCode(55296+(p>>10)),e[s++]=String.fromCharCode(56320+(p&1023))}else{const u=t[r++],c=t[r++];e[s++]=String.fromCharCode((a&15)<<12|(u&63)<<6|c&63)}}return e.join("")},wd={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();const r=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let a=0;a<t.length;a+=3){const u=t[a],c=a+1<t.length,f=c?t[a+1]:0,p=a+2<t.length,g=p?t[a+2]:0,y=u>>2,v=(u&3)<<4|f>>4;let w=(f&15)<<2|g>>6,N=g&63;p||(N=64,c||(w=64)),s.push(r[y],r[v],r[w],r[N])}return s.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(Zg(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):Z0(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();const r=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let a=0;a<t.length;){const u=r[t.charAt(a++)],f=a<t.length?r[t.charAt(a)]:0;++a;const g=a<t.length?r[t.charAt(a)]:64;++a;const v=a<t.length?r[t.charAt(a)]:64;if(++a,u==null||f==null||g==null||v==null)throw new ew;const w=u<<2|f>>4;if(s.push(w),g!==64){const N=f<<4&240|g>>2;if(s.push(N),v!==64){const D=g<<6&192|v;s.push(D)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}};class ew extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const e_=function(t){const e=Zg(t);return wd.encodeByteArray(e,!0)},Ca=function(t){return e_(t).replace(/\./g,"")},Sa=function(t){try{return wd.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */function tw(t){return t_(void 0,t)}function t_(t,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:const r=e;return new Date(r.getTime());case Object:t===void 0&&(t={});break;case Array:t=[];break;default:return e}for(const r in e)!e.hasOwnProperty(r)||!nw(r)||(t[r]=t_(t[r],e[r]));return t}function nw(t){return t!=="__proto__"}/**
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
 */function rw(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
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
 */const iw=()=>rw().__FIREBASE_DEFAULTS__,sw=()=>{if(typeof process>"u"||typeof Om>"u")return;const t=Om.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},ow=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=t&&Sa(t[1]);return e&&JSON.parse(e)},kd=()=>{try{return J0()||iw()||sw()||ow()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},aw=t=>{var e,r;return(r=(e=kd())===null||e===void 0?void 0:e.emulatorHosts)===null||r===void 0?void 0:r[t]},n_=t=>{const e=aw(t);if(!e)return;const r=e.lastIndexOf(":");if(r<=0||r+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const s=parseInt(e.substring(r+1),10);return e[0]==="["?[e.substring(1,r-1),s]:[e.substring(0,r),s]},r_=()=>{var t;return(t=kd())===null||t===void 0?void 0:t.config},lw=t=>{var e;return(e=kd())===null||e===void 0?void 0:e[`_${t}`]};/**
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
 */class Nt{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,r)=>{this.resolve=e,this.reject=r})}wrapCallback(e){return(r,s)=>{r?this.reject(r):this.resolve(s),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(r):e(r,s))}}}/**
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
 */function zr(t){try{return(t.startsWith("http://")||t.startsWith("https://")?new URL(t).hostname:t).endsWith(".cloudworkstations.dev")}catch{return!1}}async function i_(t){return(await fetch(t,{credentials:"include"})).ok}/**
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
 */function s_(t,e){if(t.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const r={alg:"none",type:"JWT"},s=e||"demo-project",a=t.iat||0,u=t.sub||t.user_id;if(!u)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const c=Object.assign({iss:`https://securetoken.google.com/${s}`,aud:s,iat:a,exp:a+3600,auth_time:a,sub:u,user_id:u,firebase:{sign_in_provider:"custom",identities:{}}},t);return[Ca(JSON.stringify(r)),Ca(JSON.stringify(c)),""].join(".")}const Cs={};function uw(){const t={prod:[],emulator:[]};for(const e of Object.keys(Cs))Cs[e]?t.emulator.push(e):t.prod.push(e);return t}function cw(t){let e=document.getElementById(t),r=!1;return e||(e=document.createElement("div"),e.setAttribute("id",t),r=!0),{created:r,element:e}}let Mm=!1;function o_(t,e){if(typeof window>"u"||typeof document>"u"||!zr(window.location.host)||Cs[t]===e||Cs[t]||Mm)return;Cs[t]=e;function r(w){return`__firebase__banner__${w}`}const s="__firebase__banner",u=uw().prod.length>0;function c(){const w=document.getElementById(s);w&&w.remove()}function f(w){w.style.display="flex",w.style.background="#7faaf0",w.style.position="fixed",w.style.bottom="5px",w.style.left="5px",w.style.padding=".5em",w.style.borderRadius="5px",w.style.alignItems="center"}function p(w,N){w.setAttribute("width","24"),w.setAttribute("id",N),w.setAttribute("height","24"),w.setAttribute("viewBox","0 0 24 24"),w.setAttribute("fill","none"),w.style.marginLeft="-6px"}function g(){const w=document.createElement("span");return w.style.cursor="pointer",w.style.marginLeft="16px",w.style.fontSize="24px",w.innerHTML=" &times;",w.onclick=()=>{Mm=!0,c()},w}function y(w,N){w.setAttribute("id",N),w.innerText="Learn more",w.href="https://firebase.google.com/docs/studio/preview-apps#preview-backend",w.setAttribute("target","__blank"),w.style.paddingLeft="5px",w.style.textDecoration="underline"}function v(){const w=cw(s),N=r("text"),D=document.getElementById(N)||document.createElement("span"),U=r("learnmore"),z=document.getElementById(U)||document.createElement("a"),he=r("preprendIcon"),ue=document.getElementById(he)||document.createElementNS("http://www.w3.org/2000/svg","svg");if(w.created){const re=w.element;f(re),y(z,U);const Z=g();p(ue,he),re.append(ue,D,z,Z),document.body.appendChild(re)}u?(D.innerText="Preview backend disconnected.",ue.innerHTML=`<g clip-path="url(#clip0_6013_33858)">
<path d="M4.8 17.6L12 5.6L19.2 17.6H4.8ZM6.91667 16.4H17.0833L12 7.93333L6.91667 16.4ZM12 15.6C12.1667 15.6 12.3056 15.5444 12.4167 15.4333C12.5389 15.3111 12.6 15.1667 12.6 15C12.6 14.8333 12.5389 14.6944 12.4167 14.5833C12.3056 14.4611 12.1667 14.4 12 14.4C11.8333 14.4 11.6889 14.4611 11.5667 14.5833C11.4556 14.6944 11.4 14.8333 11.4 15C11.4 15.1667 11.4556 15.3111 11.5667 15.4333C11.6889 15.5444 11.8333 15.6 12 15.6ZM11.4 13.6H12.6V10.4H11.4V13.6Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6013_33858">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`):(ue.innerHTML=`<g clip-path="url(#clip0_6083_34804)">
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
 */function Rt(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Ed(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(Rt())}function dw(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function hw(){const t=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof t=="object"&&t.id!==void 0}function a_(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function fw(){const t=Rt();return t.indexOf("MSIE ")>=0||t.indexOf("Trident/")>=0}function pw(){return Jg.NODE_ADMIN===!0}function l_(){try{return typeof indexedDB=="object"}catch{return!1}}function u_(){return new Promise((t,e)=>{try{let r=!0;const s="validate-browser-context-for-indexeddb-analytics-module",a=self.indexedDB.open(s);a.onsuccess=()=>{a.result.close(),r||self.indexedDB.deleteDatabase(s),t(!0)},a.onupgradeneeded=()=>{r=!1},a.onerror=()=>{var u;e(((u=a.error)===null||u===void 0?void 0:u.message)||"")}}catch(r){e(r)}})}function mw(){return!(typeof navigator>"u"||!navigator.cookieEnabled)}/**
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
 */const gw="FirebaseError";class Pn extends Error{constructor(e,r,s){super(r),this.code=e,this.customData=s,this.name=gw,Object.setPrototypeOf(this,Pn.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Br.prototype.create)}}class Br{constructor(e,r,s){this.service=e,this.serviceName=r,this.errors=s}create(e,...r){const s=r[0]||{},a=`${this.service}/${e}`,u=this.errors[e],c=u?_w(u,s):"Error",f=`${this.serviceName}: ${c} (${a}).`;return new Pn(a,f,s)}}function _w(t,e){return t.replace(yw,(r,s)=>{const a=e[s];return a!=null?String(a):`<${s}?>`})}const yw=/\{\$([^}]+)}/g;/**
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
 */function Os(t){return JSON.parse(t)}function je(t){return JSON.stringify(t)}/**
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
 */const c_=function(t){let e={},r={},s={},a="";try{const u=t.split(".");e=Os(Sa(u[0])||""),r=Os(Sa(u[1])||""),a=u[2],s=r.d||{},delete r.d}catch{}return{header:e,claims:r,data:s,signature:a}},vw=function(t){const e=c_(t),r=e.claims;return!!r&&typeof r=="object"&&r.hasOwnProperty("iat")},ww=function(t){const e=c_(t).claims;return typeof e=="object"&&e.admin===!0};/**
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
 */function nn(t,e){return Object.prototype.hasOwnProperty.call(t,e)}function Ar(t,e){if(Object.prototype.hasOwnProperty.call(t,e))return t[e]}function jc(t){for(const e in t)if(Object.prototype.hasOwnProperty.call(t,e))return!1;return!0}function Ta(t,e,r){const s={};for(const a in t)Object.prototype.hasOwnProperty.call(t,a)&&(s[a]=e.call(r,t[a],a,t));return s}function Ms(t,e){if(t===e)return!0;const r=Object.keys(t),s=Object.keys(e);for(const a of r){if(!s.includes(a))return!1;const u=t[a],c=e[a];if(bm(u)&&bm(c)){if(!Ms(u,c))return!1}else if(u!==c)return!1}for(const a of s)if(!r.includes(a))return!1;return!0}function bm(t){return t!==null&&typeof t=="object"}/**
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
 */function Cd(t){const e=[];for(const[r,s]of Object.entries(t))Array.isArray(s)?s.forEach(a=>{e.push(encodeURIComponent(r)+"="+encodeURIComponent(a))}):e.push(encodeURIComponent(r)+"="+encodeURIComponent(s));return e.length?"&"+e.join("&"):""}/**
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
 */class kw{constructor(){this.chain_=[],this.buf_=[],this.W_=[],this.pad_=[],this.inbuf_=0,this.total_=0,this.blockSize=512/8,this.pad_[0]=128;for(let e=1;e<this.blockSize;++e)this.pad_[e]=0;this.reset()}reset(){this.chain_[0]=1732584193,this.chain_[1]=4023233417,this.chain_[2]=2562383102,this.chain_[3]=271733878,this.chain_[4]=3285377520,this.inbuf_=0,this.total_=0}compress_(e,r){r||(r=0);const s=this.W_;if(typeof e=="string")for(let v=0;v<16;v++)s[v]=e.charCodeAt(r)<<24|e.charCodeAt(r+1)<<16|e.charCodeAt(r+2)<<8|e.charCodeAt(r+3),r+=4;else for(let v=0;v<16;v++)s[v]=e[r]<<24|e[r+1]<<16|e[r+2]<<8|e[r+3],r+=4;for(let v=16;v<80;v++){const w=s[v-3]^s[v-8]^s[v-14]^s[v-16];s[v]=(w<<1|w>>>31)&4294967295}let a=this.chain_[0],u=this.chain_[1],c=this.chain_[2],f=this.chain_[3],p=this.chain_[4],g,y;for(let v=0;v<80;v++){v<40?v<20?(g=f^u&(c^f),y=1518500249):(g=u^c^f,y=1859775393):v<60?(g=u&c|f&(u|c),y=2400959708):(g=u^c^f,y=3395469782);const w=(a<<5|a>>>27)+g+p+y+s[v]&4294967295;p=f,f=c,c=(u<<30|u>>>2)&4294967295,u=a,a=w}this.chain_[0]=this.chain_[0]+a&4294967295,this.chain_[1]=this.chain_[1]+u&4294967295,this.chain_[2]=this.chain_[2]+c&4294967295,this.chain_[3]=this.chain_[3]+f&4294967295,this.chain_[4]=this.chain_[4]+p&4294967295}update(e,r){if(e==null)return;r===void 0&&(r=e.length);const s=r-this.blockSize;let a=0;const u=this.buf_;let c=this.inbuf_;for(;a<r;){if(c===0)for(;a<=s;)this.compress_(e,a),a+=this.blockSize;if(typeof e=="string"){for(;a<r;)if(u[c]=e.charCodeAt(a),++c,++a,c===this.blockSize){this.compress_(u),c=0;break}}else for(;a<r;)if(u[c]=e[a],++c,++a,c===this.blockSize){this.compress_(u),c=0;break}}this.inbuf_=c,this.total_+=r}digest(){const e=[];let r=this.total_*8;this.inbuf_<56?this.update(this.pad_,56-this.inbuf_):this.update(this.pad_,this.blockSize-(this.inbuf_-56));for(let a=this.blockSize-1;a>=56;a--)this.buf_[a]=r&255,r/=256;this.compress_(this.buf_);let s=0;for(let a=0;a<5;a++)for(let u=24;u>=0;u-=8)e[s]=this.chain_[a]>>u&255,++s;return e}}function Ew(t,e){const r=new Cw(t,e);return r.subscribe.bind(r)}class Cw{constructor(e,r){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=r,this.task.then(()=>{e(this)}).catch(s=>{this.error(s)})}next(e){this.forEachObserver(r=>{r.next(e)})}error(e){this.forEachObserver(r=>{r.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,r,s){let a;if(e===void 0&&r===void 0&&s===void 0)throw new Error("Missing Observer.");Sw(e,["next","error","complete"])?a=e:a={next:e,error:r,complete:s},a.next===void 0&&(a.next=wc),a.error===void 0&&(a.error=wc),a.complete===void 0&&(a.complete=wc);const u=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?a.error(this.finalError):a.complete()}catch{}}),this.observers.push(a),u}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let r=0;r<this.observers.length;r++)this.sendOne(r,e)}sendOne(e,r){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{r(this.observers[e])}catch(s){typeof console<"u"&&console.error&&console.error(s)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function Sw(t,e){if(typeof t!="object"||t===null)return!1;for(const r of e)if(r in t&&typeof t[r]=="function")return!0;return!1}function wc(){}function xr(t,e){return`${t} failed: ${e} argument `}/**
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
 */const Tw=function(t){const e=[];let r=0;for(let s=0;s<t.length;s++){let a=t.charCodeAt(s);if(a>=55296&&a<=56319){const u=a-55296;s++,M(s<t.length,"Surrogate pair missing trail surrogate.");const c=t.charCodeAt(s)-56320;a=65536+(u<<10)+c}a<128?e[r++]=a:a<2048?(e[r++]=a>>6|192,e[r++]=a&63|128):a<65536?(e[r++]=a>>12|224,e[r++]=a>>6&63|128,e[r++]=a&63|128):(e[r++]=a>>18|240,e[r++]=a>>12&63|128,e[r++]=a>>6&63|128,e[r++]=a&63|128)}return e},Ga=function(t){let e=0;for(let r=0;r<t.length;r++){const s=t.charCodeAt(r);s<128?e++:s<2048?e+=2:s>=55296&&s<=56319?(e+=4,r++):e+=3}return e};/**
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
 */function ge(t){return t&&t._delegate?t._delegate:t}class vt{constructor(e,r,s){this.name=e,this.instanceFactory=r,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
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
 */const Cr="[DEFAULT]";/**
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
 */class Hc{constructor(e,r){this.name=e,this.container=r,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const r=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(r)){const s=new Nt;if(this.instancesDeferred.set(r,s),this.isInitialized(r)||this.shouldAutoInitialize())try{const a=this.getOrInitializeService({instanceIdentifier:r});a&&s.resolve(a)}catch{}}return this.instancesDeferred.get(r).promise}getImmediate(e){var r;const s=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),a=(r=e==null?void 0:e.optional)!==null&&r!==void 0?r:!1;if(this.isInitialized(s)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:s})}catch(u){if(a)return null;throw u}else{if(a)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Nw(e))try{this.getOrInitializeService({instanceIdentifier:Cr})}catch{}for(const[r,s]of this.instancesDeferred.entries()){const a=this.normalizeInstanceIdentifier(r);try{const u=this.getOrInitializeService({instanceIdentifier:a});s.resolve(u)}catch{}}}}clearInstance(e=Cr){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(r=>"INTERNAL"in r).map(r=>r.INTERNAL.delete()),...e.filter(r=>"_delete"in r).map(r=>r._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=Cr){return this.instances.has(e)}getOptions(e=Cr){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:r={}}=e,s=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const a=this.getOrInitializeService({instanceIdentifier:s,options:r});for(const[u,c]of this.instancesDeferred.entries()){const f=this.normalizeInstanceIdentifier(u);s===f&&c.resolve(a)}return a}onInit(e,r){var s;const a=this.normalizeInstanceIdentifier(r),u=(s=this.onInitCallbacks.get(a))!==null&&s!==void 0?s:new Set;u.add(e),this.onInitCallbacks.set(a,u);const c=this.instances.get(a);return c&&e(c,a),()=>{u.delete(e)}}invokeOnInitCallbacks(e,r){const s=this.onInitCallbacks.get(r);if(s)for(const a of s)try{a(e,r)}catch{}}getOrInitializeService({instanceIdentifier:e,options:r={}}){let s=this.instances.get(e);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:Iw(e),options:r}),this.instances.set(e,s),this.instancesOptions.set(e,r),this.invokeOnInitCallbacks(s,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,s)}catch{}return s||null}normalizeInstanceIdentifier(e=Cr){return this.component?this.component.multipleInstances?e:Cr:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function Iw(t){return t===Cr?void 0:t}function Nw(t){return t.instantiationMode==="EAGER"}/**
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
 */class d_{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const r=this.getProvider(e.name);if(r.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);r.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const r=new Hc(e,this);return this.providers.set(e,r),r}getProviders(){return Array.from(this.providers.values())}}/**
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
 */var me;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(me||(me={}));const Rw={debug:me.DEBUG,verbose:me.VERBOSE,info:me.INFO,warn:me.WARN,error:me.ERROR,silent:me.SILENT},Pw=me.INFO,Aw={[me.DEBUG]:"log",[me.VERBOSE]:"log",[me.INFO]:"info",[me.WARN]:"warn",[me.ERROR]:"error"},xw=(t,e,...r)=>{if(e<t.logLevel)return;const s=new Date().toISOString(),a=Aw[e];if(a)console[a](`[${s}]  ${t.name}:`,...r);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Sd{constructor(e){this.name=e,this._logLevel=Pw,this._logHandler=xw,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in me))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Rw[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,me.DEBUG,...e),this._logHandler(this,me.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,me.VERBOSE,...e),this._logHandler(this,me.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,me.INFO,...e),this._logHandler(this,me.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,me.WARN,...e),this._logHandler(this,me.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,me.ERROR,...e),this._logHandler(this,me.ERROR,...e)}}const Ow=(t,e)=>e.some(r=>t instanceof r);let Dm,Lm;function Mw(){return Dm||(Dm=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function bw(){return Lm||(Lm=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const h_=new WeakMap,Wc=new WeakMap,f_=new WeakMap,kc=new WeakMap,Td=new WeakMap;function Dw(t){const e=new Promise((r,s)=>{const a=()=>{t.removeEventListener("success",u),t.removeEventListener("error",c)},u=()=>{r(In(t.result)),a()},c=()=>{s(t.error),a()};t.addEventListener("success",u),t.addEventListener("error",c)});return e.then(r=>{r instanceof IDBCursor&&h_.set(r,t)}).catch(()=>{}),Td.set(e,t),e}function Lw(t){if(Wc.has(t))return;const e=new Promise((r,s)=>{const a=()=>{t.removeEventListener("complete",u),t.removeEventListener("error",c),t.removeEventListener("abort",c)},u=()=>{r(),a()},c=()=>{s(t.error||new DOMException("AbortError","AbortError")),a()};t.addEventListener("complete",u),t.addEventListener("error",c),t.addEventListener("abort",c)});Wc.set(t,e)}let $c={get(t,e,r){if(t instanceof IDBTransaction){if(e==="done")return Wc.get(t);if(e==="objectStoreNames")return t.objectStoreNames||f_.get(t);if(e==="store")return r.objectStoreNames[1]?void 0:r.objectStore(r.objectStoreNames[0])}return In(t[e])},set(t,e,r){return t[e]=r,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function Fw(t){$c=t($c)}function Uw(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...r){const s=t.call(Ec(this),e,...r);return f_.set(s,e.sort?e.sort():[e]),In(s)}:bw().includes(t)?function(...e){return t.apply(Ec(this),e),In(h_.get(this))}:function(...e){return In(t.apply(Ec(this),e))}}function zw(t){return typeof t=="function"?Uw(t):(t instanceof IDBTransaction&&Lw(t),Ow(t,Mw())?new Proxy(t,$c):t)}function In(t){if(t instanceof IDBRequest)return Dw(t);if(kc.has(t))return kc.get(t);const e=zw(t);return e!==t&&(kc.set(t,e),Td.set(e,t)),e}const Ec=t=>Td.get(t);function Qa(t,e,{blocked:r,upgrade:s,blocking:a,terminated:u}={}){const c=indexedDB.open(t,e),f=In(c);return s&&c.addEventListener("upgradeneeded",p=>{s(In(c.result),p.oldVersion,p.newVersion,In(c.transaction),p)}),r&&c.addEventListener("blocked",p=>r(p.oldVersion,p.newVersion,p)),f.then(p=>{u&&p.addEventListener("close",()=>u()),a&&p.addEventListener("versionchange",g=>a(g.oldVersion,g.newVersion,g))}).catch(()=>{}),f}function Cc(t,{blocked:e}={}){const r=indexedDB.deleteDatabase(t);return e&&r.addEventListener("blocked",s=>e(s.oldVersion,s)),In(r).then(()=>{})}const Bw=["get","getKey","getAll","getAllKeys","count"],Vw=["put","add","delete","clear"],Sc=new Map;function Fm(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(Sc.get(e))return Sc.get(e);const r=e.replace(/FromIndex$/,""),s=e!==r,a=Vw.includes(r);if(!(r in(s?IDBIndex:IDBObjectStore).prototype)||!(a||Bw.includes(r)))return;const u=async function(c,...f){const p=this.transaction(c,a?"readwrite":"readonly");let g=p.store;return s&&(g=g.index(f.shift())),(await Promise.all([g[r](...f),a&&p.done]))[0]};return Sc.set(e,u),u}Fw(t=>({...t,get:(e,r,s)=>Fm(e,r)||t.get(e,r,s),has:(e,r)=>!!Fm(e,r)||t.has(e,r)}));/**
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
 */class jw{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(r=>{if(Hw(r)){const s=r.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(r=>r).join(" ")}}function Hw(t){const e=t.getComponent();return(e==null?void 0:e.type)==="VERSION"}const qc="@firebase/app",Um="0.13.2";/**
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
 */const Nn=new Sd("@firebase/app"),Ww="@firebase/app-compat",$w="@firebase/analytics-compat",qw="@firebase/analytics",Kw="@firebase/app-check-compat",Gw="@firebase/app-check",Qw="@firebase/auth",Yw="@firebase/auth-compat",Xw="@firebase/database",Jw="@firebase/data-connect",Zw="@firebase/database-compat",ek="@firebase/functions",tk="@firebase/functions-compat",nk="@firebase/installations",rk="@firebase/installations-compat",ik="@firebase/messaging",sk="@firebase/messaging-compat",ok="@firebase/performance",ak="@firebase/performance-compat",lk="@firebase/remote-config",uk="@firebase/remote-config-compat",ck="@firebase/storage",dk="@firebase/storage-compat",hk="@firebase/firestore",fk="@firebase/ai",pk="@firebase/firestore-compat",mk="firebase",gk="11.10.0";/**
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
 */const Kc="[DEFAULT]",_k={[qc]:"fire-core",[Ww]:"fire-core-compat",[qw]:"fire-analytics",[$w]:"fire-analytics-compat",[Gw]:"fire-app-check",[Kw]:"fire-app-check-compat",[Qw]:"fire-auth",[Yw]:"fire-auth-compat",[Xw]:"fire-rtdb",[Jw]:"fire-data-connect",[Zw]:"fire-rtdb-compat",[ek]:"fire-fn",[tk]:"fire-fn-compat",[nk]:"fire-iid",[rk]:"fire-iid-compat",[ik]:"fire-fcm",[sk]:"fire-fcm-compat",[ok]:"fire-perf",[ak]:"fire-perf-compat",[lk]:"fire-rc",[uk]:"fire-rc-compat",[ck]:"fire-gcs",[dk]:"fire-gcs-compat",[hk]:"fire-fst",[pk]:"fire-fst-compat",[fk]:"fire-vertex","fire-js":"fire-js",[mk]:"fire-js-all"};/**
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
 */const Ia=new Map,yk=new Map,Gc=new Map;function zm(t,e){try{t.container.addComponent(e)}catch(r){Nn.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,r)}}function tn(t){const e=t.name;if(Gc.has(e))return Nn.debug(`There were multiple attempts to register component ${e}.`),!1;Gc.set(e,t);for(const r of Ia.values())zm(r,t);for(const r of yk.values())zm(r,t);return!0}function Ni(t,e){const r=t.container.getProvider("heartbeat").getImmediate({optional:!0});return r&&r.triggerHeartbeat(),t.container.getProvider(e)}function Sn(t){return t==null?!1:t.settings!==void 0}/**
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
 */const vk={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},Zn=new Br("app","Firebase",vk);/**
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
 */class wk{constructor(e,r,s){this._isDeleted=!1,this._options=Object.assign({},e),this._config=Object.assign({},r),this._name=r.name,this._automaticDataCollectionEnabled=r.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new vt("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw Zn.create("app-deleted",{appName:this._name})}}/**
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
 */const Ws=gk;function kk(t,e={}){let r=t;typeof e!="object"&&(e={name:e});const s=Object.assign({name:Kc,automaticDataCollectionEnabled:!0},e),a=s.name;if(typeof a!="string"||!a)throw Zn.create("bad-app-name",{appName:String(a)});if(r||(r=r_()),!r)throw Zn.create("no-options");const u=Ia.get(a);if(u){if(Ms(r,u.options)&&Ms(s,u.config))return u;throw Zn.create("duplicate-app",{appName:a})}const c=new d_(a);for(const p of Gc.values())c.addComponent(p);const f=new wk(r,s,c);return Ia.set(a,f),f}function Id(t=Kc){const e=Ia.get(t);if(!e&&t===Kc&&r_())return kk();if(!e)throw Zn.create("no-app",{appName:t});return e}function yt(t,e,r){var s;let a=(s=_k[t])!==null&&s!==void 0?s:t;r&&(a+=`-${r}`);const u=a.match(/\s|\//),c=e.match(/\s|\//);if(u||c){const f=[`Unable to register library "${a}" with version "${e}":`];u&&f.push(`library name "${a}" contains illegal characters (whitespace or "/")`),u&&c&&f.push("and"),c&&f.push(`version name "${e}" contains illegal characters (whitespace or "/")`),Nn.warn(f.join(" "));return}tn(new vt(`${a}-version`,()=>({library:a,version:e}),"VERSION"))}/**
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
 */const Ek="firebase-heartbeat-database",Ck=1,bs="firebase-heartbeat-store";let Tc=null;function p_(){return Tc||(Tc=Qa(Ek,Ck,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(bs)}catch(r){console.warn(r)}}}}).catch(t=>{throw Zn.create("idb-open",{originalErrorMessage:t.message})})),Tc}async function Sk(t){try{const r=(await p_()).transaction(bs),s=await r.objectStore(bs).get(m_(t));return await r.done,s}catch(e){if(e instanceof Pn)Nn.warn(e.message);else{const r=Zn.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});Nn.warn(r.message)}}}async function Bm(t,e){try{const s=(await p_()).transaction(bs,"readwrite");await s.objectStore(bs).put(e,m_(t)),await s.done}catch(r){if(r instanceof Pn)Nn.warn(r.message);else{const s=Zn.create("idb-set",{originalErrorMessage:r==null?void 0:r.message});Nn.warn(s.message)}}}function m_(t){return`${t.name}!${t.options.appId}`}/**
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
 */const Tk=1024,Ik=30;class Nk{constructor(e){this.container=e,this._heartbeatsCache=null;const r=this.container.getProvider("app").getImmediate();this._storage=new Pk(r),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var e,r;try{const a=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),u=Vm();if(((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((r=this._heartbeatsCache)===null||r===void 0?void 0:r.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===u||this._heartbeatsCache.heartbeats.some(c=>c.date===u))return;if(this._heartbeatsCache.heartbeats.push({date:u,agent:a}),this._heartbeatsCache.heartbeats.length>Ik){const c=Ak(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(c,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){Nn.warn(s)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const r=Vm(),{heartbeatsToSend:s,unsentEntries:a}=Rk(this._heartbeatsCache.heartbeats),u=Ca(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=r,a.length>0?(this._heartbeatsCache.heartbeats=a,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),u}catch(r){return Nn.warn(r),""}}}function Vm(){return new Date().toISOString().substring(0,10)}function Rk(t,e=Tk){const r=[];let s=t.slice();for(const a of t){const u=r.find(c=>c.agent===a.agent);if(u){if(u.dates.push(a.date),jm(r)>e){u.dates.pop();break}}else if(r.push({agent:a.agent,dates:[a.date]}),jm(r)>e){r.pop();break}s=s.slice(1)}return{heartbeatsToSend:r,unsentEntries:s}}class Pk{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return l_()?u_().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const r=await Sk(this.app);return r!=null&&r.heartbeats?r:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){var r;if(await this._canUseIndexedDBPromise){const a=await this.read();return Bm(this.app,{lastSentHeartbeatDate:(r=e.lastSentHeartbeatDate)!==null&&r!==void 0?r:a.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){var r;if(await this._canUseIndexedDBPromise){const a=await this.read();return Bm(this.app,{lastSentHeartbeatDate:(r=e.lastSentHeartbeatDate)!==null&&r!==void 0?r:a.lastSentHeartbeatDate,heartbeats:[...a.heartbeats,...e.heartbeats]})}else return}}function jm(t){return Ca(JSON.stringify({version:2,heartbeats:t})).length}function Ak(t){if(t.length===0)return-1;let e=0,r=t[0].date;for(let s=1;s<t.length;s++)t[s].date<r&&(r=t[s].date,e=s);return e}/**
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
 */function xk(t){tn(new vt("platform-logger",e=>new jw(e),"PRIVATE")),tn(new vt("heartbeat",e=>new Nk(e),"PRIVATE")),yt(qc,Um,t),yt(qc,Um,"esm2017"),yt("fire-js","")}xk("");var Ok="firebase",Mk="11.10.0";/**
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
 */yt(Ok,Mk,"app");var Hm={};const Wm="@firebase/database",$m="1.0.20";/**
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
 */let g_="";function Nd(t){g_=t}/**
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
 */class bk{constructor(e){this.domStorage_=e,this.prefix_="firebase:"}set(e,r){r==null?this.domStorage_.removeItem(this.prefixedName_(e)):this.domStorage_.setItem(this.prefixedName_(e),je(r))}get(e){const r=this.domStorage_.getItem(this.prefixedName_(e));return r==null?null:Os(r)}remove(e){this.domStorage_.removeItem(this.prefixedName_(e))}prefixedName_(e){return this.prefix_+e}toString(){return this.domStorage_.toString()}}/**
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
 */class Dk{constructor(){this.cache_={},this.isInMemoryStorage=!0}set(e,r){r==null?delete this.cache_[e]:this.cache_[e]=r}get(e){return nn(this.cache_,e)?this.cache_[e]:null}remove(e){delete this.cache_[e]}}/**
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
 */const __=function(t){try{if(typeof window<"u"&&typeof window[t]<"u"){const e=window[t];return e.setItem("firebase:sentinel","cache"),e.removeItem("firebase:sentinel"),new bk(e)}}catch{}return new Dk},Tr=__("localStorage"),Qc=__("sessionStorage");/**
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
 */const _i=new Sd("@firebase/database"),y_=(function(){let t=1;return function(){return t++}})(),v_=function(t){const e=Tw(t),r=new kw;r.update(e);const s=r.digest();return wd.encodeByteArray(s)},$s=function(...t){let e="";for(let r=0;r<t.length;r++){const s=t[r];Array.isArray(s)||s&&typeof s=="object"&&typeof s.length=="number"?e+=$s.apply(null,s):typeof s=="object"?e+=je(s):e+=s,e+=" "}return e};let Rr=null,qm=!0;const w_=function(t,e){M(!e||t===!0||t===!1,"Can't turn on custom loggers persistently."),t===!0?(_i.logLevel=me.VERBOSE,Rr=_i.log.bind(_i),e&&Qc.set("logging_enabled",!0)):typeof t=="function"?Rr=t:(Rr=null,Qc.remove("logging_enabled"))},Qe=function(...t){if(qm===!0&&(qm=!1,Rr===null&&Qc.get("logging_enabled")===!0&&w_(!0)),Rr){const e=$s.apply(null,t);Rr(e)}},qs=function(t){return function(...e){Qe(t,...e)}},Yc=function(...t){const e="FIREBASE INTERNAL ERROR: "+$s(...t);_i.error(e)},fn=function(...t){const e=`FIREBASE FATAL ERROR: ${$s(...t)}`;throw _i.error(e),new Error(e)},rt=function(...t){const e="FIREBASE WARNING: "+$s(...t);_i.warn(e)},Lk=function(){typeof window<"u"&&window.location&&window.location.protocol&&window.location.protocol.indexOf("https:")!==-1&&rt("Insecure Firebase access from a secure page. Please use https in calls to new Firebase().")},Ya=function(t){return typeof t=="number"&&(t!==t||t===Number.POSITIVE_INFINITY||t===Number.NEGATIVE_INFINITY)},Fk=function(t){if(document.readyState==="complete")t();else{let e=!1;const r=function(){if(!document.body){setTimeout(r,Math.floor(10));return}e||(e=!0,t())};document.addEventListener?(document.addEventListener("DOMContentLoaded",r,!1),window.addEventListener("load",r,!1)):document.attachEvent&&(document.attachEvent("onreadystatechange",()=>{document.readyState==="complete"&&r()}),window.attachEvent("onload",r))}},nr="[MIN_NAME]",Rn="[MAX_NAME]",Vr=function(t,e){if(t===e)return 0;if(t===nr||e===Rn)return-1;if(e===nr||t===Rn)return 1;{const r=Km(t),s=Km(e);return r!==null?s!==null?r-s===0?t.length-e.length:r-s:-1:s!==null?1:t<e?-1:1}},Uk=function(t,e){return t===e?0:t<e?-1:1},ys=function(t,e){if(e&&t in e)return e[t];throw new Error("Missing required key ("+t+") in object: "+je(e))},Rd=function(t){if(typeof t!="object"||t===null)return je(t);const e=[];for(const s in t)e.push(s);e.sort();let r="{";for(let s=0;s<e.length;s++)s!==0&&(r+=","),r+=je(e[s]),r+=":",r+=Rd(t[e[s]]);return r+="}",r},k_=function(t,e){const r=t.length;if(r<=e)return[t];const s=[];for(let a=0;a<r;a+=e)a+e>r?s.push(t.substring(a,r)):s.push(t.substring(a,a+e));return s};function Ye(t,e){for(const r in t)t.hasOwnProperty(r)&&e(r,t[r])}const E_=function(t){M(!Ya(t),"Invalid JSON number");const e=11,r=52,s=(1<<e-1)-1;let a,u,c,f,p;t===0?(u=0,c=0,a=1/t===-1/0?1:0):(a=t<0,t=Math.abs(t),t>=Math.pow(2,1-s)?(f=Math.min(Math.floor(Math.log(t)/Math.LN2),s),u=f+s,c=Math.round(t*Math.pow(2,r-f)-Math.pow(2,r))):(u=0,c=Math.round(t/Math.pow(2,1-s-r))));const g=[];for(p=r;p;p-=1)g.push(c%2?1:0),c=Math.floor(c/2);for(p=e;p;p-=1)g.push(u%2?1:0),u=Math.floor(u/2);g.push(a?1:0),g.reverse();const y=g.join("");let v="";for(p=0;p<64;p+=8){let w=parseInt(y.substr(p,8),2).toString(16);w.length===1&&(w="0"+w),v=v+w}return v.toLowerCase()},zk=function(){return!!(typeof window=="object"&&window.chrome&&window.chrome.extension&&!/^chrome/.test(window.location.href))},Bk=function(){return typeof Windows=="object"&&typeof Windows.UI=="object"};function Vk(t,e){let r="Unknown Error";t==="too_big"?r="The data requested exceeds the maximum size that can be accessed with a single request.":t==="permission_denied"?r="Client doesn't have permission to access the desired data.":t==="unavailable"&&(r="The service is unavailable");const s=new Error(t+" at "+e._path.toString()+": "+r);return s.code=t.toUpperCase(),s}const jk=new RegExp("^-?(0*)\\d{1,10}$"),Hk=-2147483648,Wk=2147483647,Km=function(t){if(jk.test(t)){const e=Number(t);if(e>=Hk&&e<=Wk)return e}return null},Ri=function(t){try{t()}catch(e){setTimeout(()=>{const r=e.stack||"";throw rt("Exception was thrown by user callback.",r),e},Math.floor(0))}},$k=function(){return(typeof window=="object"&&window.navigator&&window.navigator.userAgent||"").search(/googlebot|google webmaster tools|bingbot|yahoo! slurp|baiduspider|yandexbot|duckduckbot/i)>=0},Ss=function(t,e){const r=setTimeout(t,e);return typeof r=="number"&&typeof Deno<"u"&&Deno.unrefTimer?Deno.unrefTimer(r):typeof r=="object"&&r.unref&&r.unref(),r};/**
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
 */class qk{constructor(e,r){this.appCheckProvider=r,this.appName=e.name,Sn(e)&&e.settings.appCheckToken&&(this.serverAppAppCheckToken=e.settings.appCheckToken),this.appCheck=r==null?void 0:r.getImmediate({optional:!0}),this.appCheck||r==null||r.get().then(s=>this.appCheck=s)}getToken(e){if(this.serverAppAppCheckToken){if(e)throw new Error("Attempted reuse of `FirebaseServerApp.appCheckToken` after previous usage failed.");return Promise.resolve({token:this.serverAppAppCheckToken})}return this.appCheck?this.appCheck.getToken(e):new Promise((r,s)=>{setTimeout(()=>{this.appCheck?this.getToken(e).then(r,s):r(null)},0)})}addTokenChangeListener(e){var r;(r=this.appCheckProvider)===null||r===void 0||r.get().then(s=>s.addTokenListener(e))}notifyForInvalidToken(){rt(`Provided AppCheck credentials for the app named "${this.appName}" are invalid. This usually indicates your app was not initialized correctly.`)}}/**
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
 */class Kk{constructor(e,r,s){this.appName_=e,this.firebaseOptions_=r,this.authProvider_=s,this.auth_=null,this.auth_=s.getImmediate({optional:!0}),this.auth_||s.onInit(a=>this.auth_=a)}getToken(e){return this.auth_?this.auth_.getToken(e).catch(r=>r&&r.code==="auth/token-not-initialized"?(Qe("Got auth/token-not-initialized error.  Treating as null token."),null):Promise.reject(r)):new Promise((r,s)=>{setTimeout(()=>{this.auth_?this.getToken(e).then(r,s):r(null)},0)})}addTokenChangeListener(e){this.auth_?this.auth_.addAuthTokenListener(e):this.authProvider_.get().then(r=>r.addAuthTokenListener(e))}removeTokenChangeListener(e){this.authProvider_.get().then(r=>r.removeAuthTokenListener(e))}notifyForInvalidToken(){let e='Provided authentication credentials for the app named "'+this.appName_+'" are invalid. This usually indicates your app was not initialized correctly. ';"credential"in this.firebaseOptions_?e+='Make sure the "credential" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':"serviceAccount"in this.firebaseOptions_?e+='Make sure the "serviceAccount" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':e+='Make sure the "apiKey" and "databaseURL" properties provided to initializeApp() match the values provided for your app at https://console.firebase.google.com/.',rt(e)}}class yi{constructor(e){this.accessToken=e}getToken(e){return Promise.resolve({accessToken:this.accessToken})}addTokenChangeListener(e){e(this.accessToken)}removeTokenChangeListener(e){}notifyForInvalidToken(){}}yi.OWNER="owner";/**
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
 */const Pd="5",C_="v",S_="s",T_="r",I_="f",N_=/(console\.firebase|firebase-console-\w+\.corp|firebase\.corp)\.google\.com/,R_="ls",P_="p",Xc="ac",A_="websocket",x_="long_polling";/**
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
 */class O_{constructor(e,r,s,a,u=!1,c="",f=!1,p=!1,g=null){this.secure=r,this.namespace=s,this.webSocketOnly=a,this.nodeAdmin=u,this.persistenceKey=c,this.includeNamespaceInQueryParams=f,this.isUsingEmulator=p,this.emulatorOptions=g,this._host=e.toLowerCase(),this._domain=this._host.substr(this._host.indexOf(".")+1),this.internalHost=Tr.get("host:"+e)||this._host}isCacheableHost(){return this.internalHost.substr(0,2)==="s-"}isCustomHost(){return this._domain!=="firebaseio.com"&&this._domain!=="firebaseio-demo.com"}get host(){return this._host}set host(e){e!==this.internalHost&&(this.internalHost=e,this.isCacheableHost()&&Tr.set("host:"+this._host,this.internalHost))}toString(){let e=this.toURLString();return this.persistenceKey&&(e+="<"+this.persistenceKey+">"),e}toURLString(){const e=this.secure?"https://":"http://",r=this.includeNamespaceInQueryParams?`?ns=${this.namespace}`:"";return`${e}${this.host}/${r}`}}function Gk(t){return t.host!==t.internalHost||t.isCustomHost()||t.includeNamespaceInQueryParams}function M_(t,e,r){M(typeof e=="string","typeof type must == string"),M(typeof r=="object","typeof params must == object");let s;if(e===A_)s=(t.secure?"wss://":"ws://")+t.internalHost+"/.ws?";else if(e===x_)s=(t.secure?"https://":"http://")+t.internalHost+"/.lp?";else throw new Error("Unknown connection type: "+e);Gk(t)&&(r.ns=t.namespace);const a=[];return Ye(r,(u,c)=>{a.push(u+"="+c)}),s+a.join("&")}/**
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
 */class Qk{constructor(){this.counters_={}}incrementCounter(e,r=1){nn(this.counters_,e)||(this.counters_[e]=0),this.counters_[e]+=r}get(){return tw(this.counters_)}}/**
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
 */const Ic={},Nc={};function Ad(t){const e=t.toString();return Ic[e]||(Ic[e]=new Qk),Ic[e]}function Yk(t,e){const r=t.toString();return Nc[r]||(Nc[r]=e()),Nc[r]}/**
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
 */class Xk{constructor(e){this.onMessage_=e,this.pendingResponses=[],this.currentResponseNum=0,this.closeAfterResponse=-1,this.onClose=null}closeAfter(e,r){this.closeAfterResponse=e,this.onClose=r,this.closeAfterResponse<this.currentResponseNum&&(this.onClose(),this.onClose=null)}handleResponse(e,r){for(this.pendingResponses[e]=r;this.pendingResponses[this.currentResponseNum];){const s=this.pendingResponses[this.currentResponseNum];delete this.pendingResponses[this.currentResponseNum];for(let a=0;a<s.length;++a)s[a]&&Ri(()=>{this.onMessage_(s[a])});if(this.currentResponseNum===this.closeAfterResponse){this.onClose&&(this.onClose(),this.onClose=null);break}this.currentResponseNum++}}}/**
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
 */const Gm="start",Jk="close",Zk="pLPCommand",eE="pRTLPCB",b_="id",D_="pw",L_="ser",tE="cb",nE="seg",rE="ts",iE="d",sE="dframe",F_=1870,U_=30,oE=F_-U_,aE=25e3,lE=3e4;class Xn{constructor(e,r,s,a,u,c,f){this.connId=e,this.repoInfo=r,this.applicationId=s,this.appCheckToken=a,this.authToken=u,this.transportSessionId=c,this.lastSessionId=f,this.bytesSent=0,this.bytesReceived=0,this.everConnected_=!1,this.log_=qs(e),this.stats_=Ad(r),this.urlFn=p=>(this.appCheckToken&&(p[Xc]=this.appCheckToken),M_(r,x_,p))}open(e,r){this.curSegmentNum=0,this.onDisconnect_=r,this.myPacketOrderer=new Xk(e),this.isClosed_=!1,this.connectTimeoutTimer_=setTimeout(()=>{this.log_("Timed out trying to connect."),this.onClosed_(),this.connectTimeoutTimer_=null},Math.floor(lE)),Fk(()=>{if(this.isClosed_)return;this.scriptTagHolder=new xd((...u)=>{const[c,f,p,g,y]=u;if(this.incrementIncomingBytes_(u),!!this.scriptTagHolder)if(this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null),this.everConnected_=!0,c===Gm)this.id=f,this.password=p;else if(c===Jk)f?(this.scriptTagHolder.sendNewPolls=!1,this.myPacketOrderer.closeAfter(f,()=>{this.onClosed_()})):this.onClosed_();else throw new Error("Unrecognized command received: "+c)},(...u)=>{const[c,f]=u;this.incrementIncomingBytes_(u),this.myPacketOrderer.handleResponse(c,f)},()=>{this.onClosed_()},this.urlFn);const s={};s[Gm]="t",s[L_]=Math.floor(Math.random()*1e8),this.scriptTagHolder.uniqueCallbackIdentifier&&(s[tE]=this.scriptTagHolder.uniqueCallbackIdentifier),s[C_]=Pd,this.transportSessionId&&(s[S_]=this.transportSessionId),this.lastSessionId&&(s[R_]=this.lastSessionId),this.applicationId&&(s[P_]=this.applicationId),this.appCheckToken&&(s[Xc]=this.appCheckToken),typeof location<"u"&&location.hostname&&N_.test(location.hostname)&&(s[T_]=I_);const a=this.urlFn(s);this.log_("Connecting via long-poll to "+a),this.scriptTagHolder.addTag(a,()=>{})})}start(){this.scriptTagHolder.startLongPoll(this.id,this.password),this.addDisconnectPingFrame(this.id,this.password)}static forceAllow(){Xn.forceAllow_=!0}static forceDisallow(){Xn.forceDisallow_=!0}static isAvailable(){return Xn.forceAllow_?!0:!Xn.forceDisallow_&&typeof document<"u"&&document.createElement!=null&&!zk()&&!Bk()}markConnectionHealthy(){}shutdown_(){this.isClosed_=!0,this.scriptTagHolder&&(this.scriptTagHolder.close(),this.scriptTagHolder=null),this.myDisconnFrame&&(document.body.removeChild(this.myDisconnFrame),this.myDisconnFrame=null),this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null)}onClosed_(){this.isClosed_||(this.log_("Longpoll is closing itself"),this.shutdown_(),this.onDisconnect_&&(this.onDisconnect_(this.everConnected_),this.onDisconnect_=null))}close(){this.isClosed_||(this.log_("Longpoll is being closed."),this.shutdown_())}send(e){const r=je(e);this.bytesSent+=r.length,this.stats_.incrementCounter("bytes_sent",r.length);const s=e_(r),a=k_(s,oE);for(let u=0;u<a.length;u++)this.scriptTagHolder.enqueueSegment(this.curSegmentNum,a.length,a[u]),this.curSegmentNum++}addDisconnectPingFrame(e,r){this.myDisconnFrame=document.createElement("iframe");const s={};s[sE]="t",s[b_]=e,s[D_]=r,this.myDisconnFrame.src=this.urlFn(s),this.myDisconnFrame.style.display="none",document.body.appendChild(this.myDisconnFrame)}incrementIncomingBytes_(e){const r=je(e).length;this.bytesReceived+=r,this.stats_.incrementCounter("bytes_received",r)}}class xd{constructor(e,r,s,a){this.onDisconnect=s,this.urlFn=a,this.outstandingRequests=new Set,this.pendingSegs=[],this.currentSerial=Math.floor(Math.random()*1e8),this.sendNewPolls=!0;{this.uniqueCallbackIdentifier=y_(),window[Zk+this.uniqueCallbackIdentifier]=e,window[eE+this.uniqueCallbackIdentifier]=r,this.myIFrame=xd.createIFrame_();let u="";this.myIFrame.src&&this.myIFrame.src.substr(0,11)==="javascript:"&&(u='<script>document.domain="'+document.domain+'";<\/script>');const c="<html><body>"+u+"</body></html>";try{this.myIFrame.doc.open(),this.myIFrame.doc.write(c),this.myIFrame.doc.close()}catch(f){Qe("frame writing exception"),f.stack&&Qe(f.stack),Qe(f)}}}static createIFrame_(){const e=document.createElement("iframe");if(e.style.display="none",document.body){document.body.appendChild(e);try{e.contentWindow.document||Qe("No IE domain setting required")}catch{const s=document.domain;e.src="javascript:void((function(){document.open();document.domain='"+s+"';document.close();})())"}}else throw"Document body has not initialized. Wait to initialize Firebase until after the document is ready.";return e.contentDocument?e.doc=e.contentDocument:e.contentWindow?e.doc=e.contentWindow.document:e.document&&(e.doc=e.document),e}close(){this.alive=!1,this.myIFrame&&(this.myIFrame.doc.body.textContent="",setTimeout(()=>{this.myIFrame!==null&&(document.body.removeChild(this.myIFrame),this.myIFrame=null)},Math.floor(0)));const e=this.onDisconnect;e&&(this.onDisconnect=null,e())}startLongPoll(e,r){for(this.myID=e,this.myPW=r,this.alive=!0;this.newRequest_(););}newRequest_(){if(this.alive&&this.sendNewPolls&&this.outstandingRequests.size<(this.pendingSegs.length>0?2:1)){this.currentSerial++;const e={};e[b_]=this.myID,e[D_]=this.myPW,e[L_]=this.currentSerial;let r=this.urlFn(e),s="",a=0;for(;this.pendingSegs.length>0&&this.pendingSegs[0].d.length+U_+s.length<=F_;){const c=this.pendingSegs.shift();s=s+"&"+nE+a+"="+c.seg+"&"+rE+a+"="+c.ts+"&"+iE+a+"="+c.d,a++}return r=r+s,this.addLongPollTag_(r,this.currentSerial),!0}else return!1}enqueueSegment(e,r,s){this.pendingSegs.push({seg:e,ts:r,d:s}),this.alive&&this.newRequest_()}addLongPollTag_(e,r){this.outstandingRequests.add(r);const s=()=>{this.outstandingRequests.delete(r),this.newRequest_()},a=setTimeout(s,Math.floor(aE)),u=()=>{clearTimeout(a),s()};this.addTag(e,u)}addTag(e,r){setTimeout(()=>{try{if(!this.sendNewPolls)return;const s=this.myIFrame.doc.createElement("script");s.type="text/javascript",s.async=!0,s.src=e,s.onload=s.onreadystatechange=function(){const a=s.readyState;(!a||a==="loaded"||a==="complete")&&(s.onload=s.onreadystatechange=null,s.parentNode&&s.parentNode.removeChild(s),r())},s.onerror=()=>{Qe("Long-poll script failed to load: "+e),this.sendNewPolls=!1,this.close()},this.myIFrame.doc.body.appendChild(s)}catch{}},Math.floor(1))}}/**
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
 */const uE=16384,cE=45e3;let Na=null;typeof MozWebSocket<"u"?Na=MozWebSocket:typeof WebSocket<"u"&&(Na=WebSocket);class Ft{constructor(e,r,s,a,u,c,f){this.connId=e,this.applicationId=s,this.appCheckToken=a,this.authToken=u,this.keepaliveTimer=null,this.frames=null,this.totalFrames=0,this.bytesSent=0,this.bytesReceived=0,this.log_=qs(this.connId),this.stats_=Ad(r),this.connURL=Ft.connectionURL_(r,c,f,a,s),this.nodeAdmin=r.nodeAdmin}static connectionURL_(e,r,s,a,u){const c={};return c[C_]=Pd,typeof location<"u"&&location.hostname&&N_.test(location.hostname)&&(c[T_]=I_),r&&(c[S_]=r),s&&(c[R_]=s),a&&(c[Xc]=a),u&&(c[P_]=u),M_(e,A_,c)}open(e,r){this.onDisconnect=r,this.onMessage=e,this.log_("Websocket connecting to "+this.connURL),this.everConnected_=!1,Tr.set("previous_websocket_failure",!0);try{let s;pw(),this.mySock=new Na(this.connURL,[],s)}catch(s){this.log_("Error instantiating WebSocket.");const a=s.message||s.data;a&&this.log_(a),this.onClosed_();return}this.mySock.onopen=()=>{this.log_("Websocket connected."),this.everConnected_=!0},this.mySock.onclose=()=>{this.log_("Websocket connection was disconnected."),this.mySock=null,this.onClosed_()},this.mySock.onmessage=s=>{this.handleIncomingFrame(s)},this.mySock.onerror=s=>{this.log_("WebSocket error.  Closing connection.");const a=s.message||s.data;a&&this.log_(a),this.onClosed_()}}start(){}static forceDisallow(){Ft.forceDisallow_=!0}static isAvailable(){let e=!1;if(typeof navigator<"u"&&navigator.userAgent){const r=/Android ([0-9]{0,}\.[0-9]{0,})/,s=navigator.userAgent.match(r);s&&s.length>1&&parseFloat(s[1])<4.4&&(e=!0)}return!e&&Na!==null&&!Ft.forceDisallow_}static previouslyFailed(){return Tr.isInMemoryStorage||Tr.get("previous_websocket_failure")===!0}markConnectionHealthy(){Tr.remove("previous_websocket_failure")}appendFrame_(e){if(this.frames.push(e),this.frames.length===this.totalFrames){const r=this.frames.join("");this.frames=null;const s=Os(r);this.onMessage(s)}}handleNewFrameCount_(e){this.totalFrames=e,this.frames=[]}extractFrameCount_(e){if(M(this.frames===null,"We already have a frame buffer"),e.length<=6){const r=Number(e);if(!isNaN(r))return this.handleNewFrameCount_(r),null}return this.handleNewFrameCount_(1),e}handleIncomingFrame(e){if(this.mySock===null)return;const r=e.data;if(this.bytesReceived+=r.length,this.stats_.incrementCounter("bytes_received",r.length),this.resetKeepAlive(),this.frames!==null)this.appendFrame_(r);else{const s=this.extractFrameCount_(r);s!==null&&this.appendFrame_(s)}}send(e){this.resetKeepAlive();const r=je(e);this.bytesSent+=r.length,this.stats_.incrementCounter("bytes_sent",r.length);const s=k_(r,uE);s.length>1&&this.sendString_(String(s.length));for(let a=0;a<s.length;a++)this.sendString_(s[a])}shutdown_(){this.isClosed_=!0,this.keepaliveTimer&&(clearInterval(this.keepaliveTimer),this.keepaliveTimer=null),this.mySock&&(this.mySock.close(),this.mySock=null)}onClosed_(){this.isClosed_||(this.log_("WebSocket is closing itself"),this.shutdown_(),this.onDisconnect&&(this.onDisconnect(this.everConnected_),this.onDisconnect=null))}close(){this.isClosed_||(this.log_("WebSocket is being closed"),this.shutdown_())}resetKeepAlive(){clearInterval(this.keepaliveTimer),this.keepaliveTimer=setInterval(()=>{this.mySock&&this.sendString_("0"),this.resetKeepAlive()},Math.floor(cE))}sendString_(e){try{this.mySock.send(e)}catch(r){this.log_("Exception thrown from WebSocket.send():",r.message||r.data,"Closing connection."),setTimeout(this.onClosed_.bind(this),0)}}}Ft.responsesRequiredToBeHealthy=2;Ft.healthyTimeout=3e4;/**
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
 */class ki{static get ALL_TRANSPORTS(){return[Xn,Ft]}static get IS_TRANSPORT_INITIALIZED(){return this.globalTransportInitialized_}constructor(e){this.initTransports_(e)}initTransports_(e){const r=Ft&&Ft.isAvailable();let s=r&&!Ft.previouslyFailed();if(e.webSocketOnly&&(r||rt("wss:// URL used, but browser isn't known to support websockets.  Trying anyway."),s=!0),s)this.transports_=[Ft];else{const a=this.transports_=[];for(const u of ki.ALL_TRANSPORTS)u&&u.isAvailable()&&a.push(u);ki.globalTransportInitialized_=!0}}initialTransport(){if(this.transports_.length>0)return this.transports_[0];throw new Error("No transports available")}upgradeTransport(){return this.transports_.length>1?this.transports_[1]:null}}ki.globalTransportInitialized_=!1;/**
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
 */const dE=6e4,hE=5e3,fE=10*1024,pE=100*1024,Rc="t",Qm="d",mE="s",Ym="r",gE="e",Xm="o",Jm="a",Zm="n",eg="p",_E="h";class yE{constructor(e,r,s,a,u,c,f,p,g,y){this.id=e,this.repoInfo_=r,this.applicationId_=s,this.appCheckToken_=a,this.authToken_=u,this.onMessage_=c,this.onReady_=f,this.onDisconnect_=p,this.onKill_=g,this.lastSessionId=y,this.connectionCount=0,this.pendingDataMessages=[],this.state_=0,this.log_=qs("c:"+this.id+":"),this.transportManager_=new ki(r),this.log_("Connection created"),this.start_()}start_(){const e=this.transportManager_.initialTransport();this.conn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,null,this.lastSessionId),this.primaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const r=this.connReceiver_(this.conn_),s=this.disconnReceiver_(this.conn_);this.tx_=this.conn_,this.rx_=this.conn_,this.secondaryConn_=null,this.isHealthy_=!1,setTimeout(()=>{this.conn_&&this.conn_.open(r,s)},Math.floor(0));const a=e.healthyTimeout||0;a>0&&(this.healthyTimeout_=Ss(()=>{this.healthyTimeout_=null,this.isHealthy_||(this.conn_&&this.conn_.bytesReceived>pE?(this.log_("Connection exceeded healthy timeout but has received "+this.conn_.bytesReceived+" bytes.  Marking connection healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()):this.conn_&&this.conn_.bytesSent>fE?this.log_("Connection exceeded healthy timeout but has sent "+this.conn_.bytesSent+" bytes.  Leaving connection alive."):(this.log_("Closing unhealthy connection after timeout."),this.close()))},Math.floor(a)))}nextTransportId_(){return"c:"+this.id+":"+this.connectionCount++}disconnReceiver_(e){return r=>{e===this.conn_?this.onConnectionLost_(r):e===this.secondaryConn_?(this.log_("Secondary connection lost."),this.onSecondaryConnectionLost_()):this.log_("closing an old connection")}}connReceiver_(e){return r=>{this.state_!==2&&(e===this.rx_?this.onPrimaryMessageReceived_(r):e===this.secondaryConn_?this.onSecondaryMessageReceived_(r):this.log_("message on old connection"))}}sendRequest(e){const r={t:"d",d:e};this.sendData_(r)}tryCleanupConnection(){this.tx_===this.secondaryConn_&&this.rx_===this.secondaryConn_&&(this.log_("cleaning up and promoting a connection: "+this.secondaryConn_.connId),this.conn_=this.secondaryConn_,this.secondaryConn_=null)}onSecondaryControl_(e){if(Rc in e){const r=e[Rc];r===Jm?this.upgradeIfSecondaryHealthy_():r===Ym?(this.log_("Got a reset on secondary, closing it"),this.secondaryConn_.close(),(this.tx_===this.secondaryConn_||this.rx_===this.secondaryConn_)&&this.close()):r===Xm&&(this.log_("got pong on secondary."),this.secondaryResponsesRequired_--,this.upgradeIfSecondaryHealthy_())}}onSecondaryMessageReceived_(e){const r=ys("t",e),s=ys("d",e);if(r==="c")this.onSecondaryControl_(s);else if(r==="d")this.pendingDataMessages.push(s);else throw new Error("Unknown protocol layer: "+r)}upgradeIfSecondaryHealthy_(){this.secondaryResponsesRequired_<=0?(this.log_("Secondary connection is healthy."),this.isHealthy_=!0,this.secondaryConn_.markConnectionHealthy(),this.proceedWithUpgrade_()):(this.log_("sending ping on secondary."),this.secondaryConn_.send({t:"c",d:{t:eg,d:{}}}))}proceedWithUpgrade_(){this.secondaryConn_.start(),this.log_("sending client ack on secondary"),this.secondaryConn_.send({t:"c",d:{t:Jm,d:{}}}),this.log_("Ending transmission on primary"),this.conn_.send({t:"c",d:{t:Zm,d:{}}}),this.tx_=this.secondaryConn_,this.tryCleanupConnection()}onPrimaryMessageReceived_(e){const r=ys("t",e),s=ys("d",e);r==="c"?this.onControl_(s):r==="d"&&this.onDataMessage_(s)}onDataMessage_(e){this.onPrimaryResponse_(),this.onMessage_(e)}onPrimaryResponse_(){this.isHealthy_||(this.primaryResponsesRequired_--,this.primaryResponsesRequired_<=0&&(this.log_("Primary connection is healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()))}onControl_(e){const r=ys(Rc,e);if(Qm in e){const s=e[Qm];if(r===_E){const a=Object.assign({},s);this.repoInfo_.isUsingEmulator&&(a.h=this.repoInfo_.host),this.onHandshake_(a)}else if(r===Zm){this.log_("recvd end transmission on primary"),this.rx_=this.secondaryConn_;for(let a=0;a<this.pendingDataMessages.length;++a)this.onDataMessage_(this.pendingDataMessages[a]);this.pendingDataMessages=[],this.tryCleanupConnection()}else r===mE?this.onConnectionShutdown_(s):r===Ym?this.onReset_(s):r===gE?Yc("Server Error: "+s):r===Xm?(this.log_("got pong on primary."),this.onPrimaryResponse_(),this.sendPingOnPrimaryIfNecessary_()):Yc("Unknown control packet command: "+r)}}onHandshake_(e){const r=e.ts,s=e.v,a=e.h;this.sessionId=e.s,this.repoInfo_.host=a,this.state_===0&&(this.conn_.start(),this.onConnectionEstablished_(this.conn_,r),Pd!==s&&rt("Protocol version mismatch detected"),this.tryStartUpgrade_())}tryStartUpgrade_(){const e=this.transportManager_.upgradeTransport();e&&this.startUpgrade_(e)}startUpgrade_(e){this.secondaryConn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,this.sessionId),this.secondaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const r=this.connReceiver_(this.secondaryConn_),s=this.disconnReceiver_(this.secondaryConn_);this.secondaryConn_.open(r,s),Ss(()=>{this.secondaryConn_&&(this.log_("Timed out trying to upgrade."),this.secondaryConn_.close())},Math.floor(dE))}onReset_(e){this.log_("Reset packet received.  New host: "+e),this.repoInfo_.host=e,this.state_===1?this.close():(this.closeConnections_(),this.start_())}onConnectionEstablished_(e,r){this.log_("Realtime connection established."),this.conn_=e,this.state_=1,this.onReady_&&(this.onReady_(r,this.sessionId),this.onReady_=null),this.primaryResponsesRequired_===0?(this.log_("Primary connection is healthy."),this.isHealthy_=!0):Ss(()=>{this.sendPingOnPrimaryIfNecessary_()},Math.floor(hE))}sendPingOnPrimaryIfNecessary_(){!this.isHealthy_&&this.state_===1&&(this.log_("sending ping on primary."),this.sendData_({t:"c",d:{t:eg,d:{}}}))}onSecondaryConnectionLost_(){const e=this.secondaryConn_;this.secondaryConn_=null,(this.tx_===e||this.rx_===e)&&this.close()}onConnectionLost_(e){this.conn_=null,!e&&this.state_===0?(this.log_("Realtime connection failed."),this.repoInfo_.isCacheableHost()&&(Tr.remove("host:"+this.repoInfo_.host),this.repoInfo_.internalHost=this.repoInfo_.host)):this.state_===1&&this.log_("Realtime connection lost."),this.close()}onConnectionShutdown_(e){this.log_("Connection shutdown command received. Shutting down..."),this.onKill_&&(this.onKill_(e),this.onKill_=null),this.onDisconnect_=null,this.close()}sendData_(e){if(this.state_!==1)throw"Connection is not connected";this.tx_.send(e)}close(){this.state_!==2&&(this.log_("Closing realtime connection."),this.state_=2,this.closeConnections_(),this.onDisconnect_&&(this.onDisconnect_(),this.onDisconnect_=null))}closeConnections_(){this.log_("Shutting down all connections"),this.conn_&&(this.conn_.close(),this.conn_=null),this.secondaryConn_&&(this.secondaryConn_.close(),this.secondaryConn_=null),this.healthyTimeout_&&(clearTimeout(this.healthyTimeout_),this.healthyTimeout_=null)}}/**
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
 */class z_{put(e,r,s,a){}merge(e,r,s,a){}refreshAuthToken(e){}refreshAppCheckToken(e){}onDisconnectPut(e,r,s){}onDisconnectMerge(e,r,s){}onDisconnectCancel(e,r){}reportStats(e){}}/**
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
 */class B_{constructor(e){this.allowedEvents_=e,this.listeners_={},M(Array.isArray(e)&&e.length>0,"Requires a non-empty array")}trigger(e,...r){if(Array.isArray(this.listeners_[e])){const s=[...this.listeners_[e]];for(let a=0;a<s.length;a++)s[a].callback.apply(s[a].context,r)}}on(e,r,s){this.validateEventType_(e),this.listeners_[e]=this.listeners_[e]||[],this.listeners_[e].push({callback:r,context:s});const a=this.getInitialEvent(e);a&&r.apply(s,a)}off(e,r,s){this.validateEventType_(e);const a=this.listeners_[e]||[];for(let u=0;u<a.length;u++)if(a[u].callback===r&&(!s||s===a[u].context)){a.splice(u,1);return}}validateEventType_(e){M(this.allowedEvents_.find(r=>r===e),"Unknown event: "+e)}}/**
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
 */class Ra extends B_{static getInstance(){return new Ra}constructor(){super(["online"]),this.online_=!0,typeof window<"u"&&typeof window.addEventListener<"u"&&!Ed()&&(window.addEventListener("online",()=>{this.online_||(this.online_=!0,this.trigger("online",!0))},!1),window.addEventListener("offline",()=>{this.online_&&(this.online_=!1,this.trigger("online",!1))},!1))}getInitialEvent(e){return M(e==="online","Unknown event type: "+e),[this.online_]}currentlyOnline(){return this.online_}}/**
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
 */const tg=32,ng=768;class de{constructor(e,r){if(r===void 0){this.pieces_=e.split("/");let s=0;for(let a=0;a<this.pieces_.length;a++)this.pieces_[a].length>0&&(this.pieces_[s]=this.pieces_[a],s++);this.pieces_.length=s,this.pieceNum_=0}else this.pieces_=e,this.pieceNum_=r}toString(){let e="";for(let r=this.pieceNum_;r<this.pieces_.length;r++)this.pieces_[r]!==""&&(e+="/"+this.pieces_[r]);return e||"/"}}function le(){return new de("")}function X(t){return t.pieceNum_>=t.pieces_.length?null:t.pieces_[t.pieceNum_]}function rr(t){return t.pieces_.length-t.pieceNum_}function _e(t){let e=t.pieceNum_;return e<t.pieces_.length&&e++,new de(t.pieces_,e)}function Od(t){return t.pieceNum_<t.pieces_.length?t.pieces_[t.pieces_.length-1]:null}function vE(t){let e="";for(let r=t.pieceNum_;r<t.pieces_.length;r++)t.pieces_[r]!==""&&(e+="/"+encodeURIComponent(String(t.pieces_[r])));return e||"/"}function Ds(t,e=0){return t.pieces_.slice(t.pieceNum_+e)}function V_(t){if(t.pieceNum_>=t.pieces_.length)return null;const e=[];for(let r=t.pieceNum_;r<t.pieces_.length-1;r++)e.push(t.pieces_[r]);return new de(e,0)}function Ie(t,e){const r=[];for(let s=t.pieceNum_;s<t.pieces_.length;s++)r.push(t.pieces_[s]);if(e instanceof de)for(let s=e.pieceNum_;s<e.pieces_.length;s++)r.push(e.pieces_[s]);else{const s=e.split("/");for(let a=0;a<s.length;a++)s[a].length>0&&r.push(s[a])}return new de(r,0)}function J(t){return t.pieceNum_>=t.pieces_.length}function lt(t,e){const r=X(t),s=X(e);if(r===null)return e;if(r===s)return lt(_e(t),_e(e));throw new Error("INTERNAL ERROR: innerPath ("+e+") is not within outerPath ("+t+")")}function wE(t,e){const r=Ds(t,0),s=Ds(e,0);for(let a=0;a<r.length&&a<s.length;a++){const u=Vr(r[a],s[a]);if(u!==0)return u}return r.length===s.length?0:r.length<s.length?-1:1}function Md(t,e){if(rr(t)!==rr(e))return!1;for(let r=t.pieceNum_,s=e.pieceNum_;r<=t.pieces_.length;r++,s++)if(t.pieces_[r]!==e.pieces_[s])return!1;return!0}function Ut(t,e){let r=t.pieceNum_,s=e.pieceNum_;if(rr(t)>rr(e))return!1;for(;r<t.pieces_.length;){if(t.pieces_[r]!==e.pieces_[s])return!1;++r,++s}return!0}class kE{constructor(e,r){this.errorPrefix_=r,this.parts_=Ds(e,0),this.byteLength_=Math.max(1,this.parts_.length);for(let s=0;s<this.parts_.length;s++)this.byteLength_+=Ga(this.parts_[s]);j_(this)}}function EE(t,e){t.parts_.length>0&&(t.byteLength_+=1),t.parts_.push(e),t.byteLength_+=Ga(e),j_(t)}function CE(t){const e=t.parts_.pop();t.byteLength_-=Ga(e),t.parts_.length>0&&(t.byteLength_-=1)}function j_(t){if(t.byteLength_>ng)throw new Error(t.errorPrefix_+"has a key path longer than "+ng+" bytes ("+t.byteLength_+").");if(t.parts_.length>tg)throw new Error(t.errorPrefix_+"path specified exceeds the maximum depth that can be written ("+tg+") or object contains a cycle "+Sr(t))}function Sr(t){return t.parts_.length===0?"":"in property '"+t.parts_.join(".")+"'"}/**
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
 */class bd extends B_{static getInstance(){return new bd}constructor(){super(["visible"]);let e,r;typeof document<"u"&&typeof document.addEventListener<"u"&&(typeof document.hidden<"u"?(r="visibilitychange",e="hidden"):typeof document.mozHidden<"u"?(r="mozvisibilitychange",e="mozHidden"):typeof document.msHidden<"u"?(r="msvisibilitychange",e="msHidden"):typeof document.webkitHidden<"u"&&(r="webkitvisibilitychange",e="webkitHidden")),this.visible_=!0,r&&document.addEventListener(r,()=>{const s=!document[e];s!==this.visible_&&(this.visible_=s,this.trigger("visible",s))},!1)}getInitialEvent(e){return M(e==="visible","Unknown event type: "+e),[this.visible_]}}/**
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
 */const vs=1e3,SE=300*1e3,rg=30*1e3,TE=1.3,IE=3e4,NE="server_kill",ig=3;class zt extends z_{constructor(e,r,s,a,u,c,f,p){if(super(),this.repoInfo_=e,this.applicationId_=r,this.onDataUpdate_=s,this.onConnectStatus_=a,this.onServerInfoUpdate_=u,this.authTokenProvider_=c,this.appCheckTokenProvider_=f,this.authOverride_=p,this.id=zt.nextPersistentConnectionId_++,this.log_=qs("p:"+this.id+":"),this.interruptReasons_={},this.listens=new Map,this.outstandingPuts_=[],this.outstandingGets_=[],this.outstandingPutCount_=0,this.outstandingGetCount_=0,this.onDisconnectRequestQueue_=[],this.connected_=!1,this.reconnectDelay_=vs,this.maxReconnectDelay_=SE,this.securityDebugCallback_=null,this.lastSessionId=null,this.establishConnectionTimer_=null,this.visible_=!1,this.requestCBHash_={},this.requestNumber_=0,this.realtime_=null,this.authToken_=null,this.appCheckToken_=null,this.forceTokenRefresh_=!1,this.invalidAuthTokenCount_=0,this.invalidAppCheckTokenCount_=0,this.firstConnection_=!0,this.lastConnectionAttemptTime_=null,this.lastConnectionEstablishedTime_=null,p)throw new Error("Auth override specified in options, but not supported on non Node.js platforms");bd.getInstance().on("visible",this.onVisible_,this),e.host.indexOf("fblocal")===-1&&Ra.getInstance().on("online",this.onOnline_,this)}sendRequest(e,r,s){const a=++this.requestNumber_,u={r:a,a:e,b:r};this.log_(je(u)),M(this.connected_,"sendRequest call when we're not connected not allowed."),this.realtime_.sendRequest(u),s&&(this.requestCBHash_[a]=s)}get(e){this.initConnection_();const r=new Nt,a={action:"g",request:{p:e._path.toString(),q:e._queryObject},onComplete:c=>{const f=c.d;c.s==="ok"?r.resolve(f):r.reject(f)}};this.outstandingGets_.push(a),this.outstandingGetCount_++;const u=this.outstandingGets_.length-1;return this.connected_&&this.sendGet_(u),r.promise}listen(e,r,s,a){this.initConnection_();const u=e._queryIdentifier,c=e._path.toString();this.log_("Listen called for "+c+" "+u),this.listens.has(c)||this.listens.set(c,new Map),M(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"listen() called for non-default but complete query"),M(!this.listens.get(c).has(u),"listen() called twice for same path/queryId.");const f={onComplete:a,hashFn:r,query:e,tag:s};this.listens.get(c).set(u,f),this.connected_&&this.sendListen_(f)}sendGet_(e){const r=this.outstandingGets_[e];this.sendRequest("g",r.request,s=>{delete this.outstandingGets_[e],this.outstandingGetCount_--,this.outstandingGetCount_===0&&(this.outstandingGets_=[]),r.onComplete&&r.onComplete(s)})}sendListen_(e){const r=e.query,s=r._path.toString(),a=r._queryIdentifier;this.log_("Listen on "+s+" for "+a);const u={p:s},c="q";e.tag&&(u.q=r._queryObject,u.t=e.tag),u.h=e.hashFn(),this.sendRequest(c,u,f=>{const p=f.d,g=f.s;zt.warnOnListenWarnings_(p,r),(this.listens.get(s)&&this.listens.get(s).get(a))===e&&(this.log_("listen response",f),g!=="ok"&&this.removeListen_(s,a),e.onComplete&&e.onComplete(g,p))})}static warnOnListenWarnings_(e,r){if(e&&typeof e=="object"&&nn(e,"w")){const s=Ar(e,"w");if(Array.isArray(s)&&~s.indexOf("no_index")){const a='".indexOn": "'+r._queryParams.getIndex().toString()+'"',u=r._path.toString();rt(`Using an unspecified index. Your data will be downloaded and filtered on the client. Consider adding ${a} at ${u} to your security rules for better performance.`)}}}refreshAuthToken(e){this.authToken_=e,this.log_("Auth token refreshed"),this.authToken_?this.tryAuth():this.connected_&&this.sendRequest("unauth",{},()=>{}),this.reduceReconnectDelayIfAdminCredential_(e)}reduceReconnectDelayIfAdminCredential_(e){(e&&e.length===40||ww(e))&&(this.log_("Admin auth credential detected.  Reducing max reconnect time."),this.maxReconnectDelay_=rg)}refreshAppCheckToken(e){this.appCheckToken_=e,this.log_("App check token refreshed"),this.appCheckToken_?this.tryAppCheck():this.connected_&&this.sendRequest("unappeck",{},()=>{})}tryAuth(){if(this.connected_&&this.authToken_){const e=this.authToken_,r=vw(e)?"auth":"gauth",s={cred:e};this.authOverride_===null?s.noauth=!0:typeof this.authOverride_=="object"&&(s.authvar=this.authOverride_),this.sendRequest(r,s,a=>{const u=a.s,c=a.d||"error";this.authToken_===e&&(u==="ok"?this.invalidAuthTokenCount_=0:this.onAuthRevoked_(u,c))})}}tryAppCheck(){this.connected_&&this.appCheckToken_&&this.sendRequest("appcheck",{token:this.appCheckToken_},e=>{const r=e.s,s=e.d||"error";r==="ok"?this.invalidAppCheckTokenCount_=0:this.onAppCheckRevoked_(r,s)})}unlisten(e,r){const s=e._path.toString(),a=e._queryIdentifier;this.log_("Unlisten called for "+s+" "+a),M(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"unlisten() called for non-default but complete query"),this.removeListen_(s,a)&&this.connected_&&this.sendUnlisten_(s,a,e._queryObject,r)}sendUnlisten_(e,r,s,a){this.log_("Unlisten on "+e+" for "+r);const u={p:e},c="n";a&&(u.q=s,u.t=a),this.sendRequest(c,u)}onDisconnectPut(e,r,s){this.initConnection_(),this.connected_?this.sendOnDisconnect_("o",e,r,s):this.onDisconnectRequestQueue_.push({pathString:e,action:"o",data:r,onComplete:s})}onDisconnectMerge(e,r,s){this.initConnection_(),this.connected_?this.sendOnDisconnect_("om",e,r,s):this.onDisconnectRequestQueue_.push({pathString:e,action:"om",data:r,onComplete:s})}onDisconnectCancel(e,r){this.initConnection_(),this.connected_?this.sendOnDisconnect_("oc",e,null,r):this.onDisconnectRequestQueue_.push({pathString:e,action:"oc",data:null,onComplete:r})}sendOnDisconnect_(e,r,s,a){const u={p:r,d:s};this.log_("onDisconnect "+e,u),this.sendRequest(e,u,c=>{a&&setTimeout(()=>{a(c.s,c.d)},Math.floor(0))})}put(e,r,s,a){this.putInternal("p",e,r,s,a)}merge(e,r,s,a){this.putInternal("m",e,r,s,a)}putInternal(e,r,s,a,u){this.initConnection_();const c={p:r,d:s};u!==void 0&&(c.h=u),this.outstandingPuts_.push({action:e,request:c,onComplete:a}),this.outstandingPutCount_++;const f=this.outstandingPuts_.length-1;this.connected_?this.sendPut_(f):this.log_("Buffering put: "+r)}sendPut_(e){const r=this.outstandingPuts_[e].action,s=this.outstandingPuts_[e].request,a=this.outstandingPuts_[e].onComplete;this.outstandingPuts_[e].queued=this.connected_,this.sendRequest(r,s,u=>{this.log_(r+" response",u),delete this.outstandingPuts_[e],this.outstandingPutCount_--,this.outstandingPutCount_===0&&(this.outstandingPuts_=[]),a&&a(u.s,u.d)})}reportStats(e){if(this.connected_){const r={c:e};this.log_("reportStats",r),this.sendRequest("s",r,s=>{if(s.s!=="ok"){const u=s.d;this.log_("reportStats","Error sending stats: "+u)}})}}onDataMessage_(e){if("r"in e){this.log_("from server: "+je(e));const r=e.r,s=this.requestCBHash_[r];s&&(delete this.requestCBHash_[r],s(e.b))}else{if("error"in e)throw"A server-side error has occurred: "+e.error;"a"in e&&this.onDataPush_(e.a,e.b)}}onDataPush_(e,r){this.log_("handleServerMessage",e,r),e==="d"?this.onDataUpdate_(r.p,r.d,!1,r.t):e==="m"?this.onDataUpdate_(r.p,r.d,!0,r.t):e==="c"?this.onListenRevoked_(r.p,r.q):e==="ac"?this.onAuthRevoked_(r.s,r.d):e==="apc"?this.onAppCheckRevoked_(r.s,r.d):e==="sd"?this.onSecurityDebugPacket_(r):Yc("Unrecognized action received from server: "+je(e)+`
Are you using the latest client?`)}onReady_(e,r){this.log_("connection ready"),this.connected_=!0,this.lastConnectionEstablishedTime_=new Date().getTime(),this.handleTimestamp_(e),this.lastSessionId=r,this.firstConnection_&&this.sendConnectStats_(),this.restoreState_(),this.firstConnection_=!1,this.onConnectStatus_(!0)}scheduleConnect_(e){M(!this.realtime_,"Scheduling a connect when we're already connected/ing?"),this.establishConnectionTimer_&&clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=setTimeout(()=>{this.establishConnectionTimer_=null,this.establishConnection_()},Math.floor(e))}initConnection_(){!this.realtime_&&this.firstConnection_&&this.scheduleConnect_(0)}onVisible_(e){e&&!this.visible_&&this.reconnectDelay_===this.maxReconnectDelay_&&(this.log_("Window became visible.  Reducing delay."),this.reconnectDelay_=vs,this.realtime_||this.scheduleConnect_(0)),this.visible_=e}onOnline_(e){e?(this.log_("Browser went online."),this.reconnectDelay_=vs,this.realtime_||this.scheduleConnect_(0)):(this.log_("Browser went offline.  Killing connection."),this.realtime_&&this.realtime_.close())}onRealtimeDisconnect_(){if(this.log_("data client disconnected"),this.connected_=!1,this.realtime_=null,this.cancelSentTransactions_(),this.requestCBHash_={},this.shouldReconnect_()){this.visible_?this.lastConnectionEstablishedTime_&&(new Date().getTime()-this.lastConnectionEstablishedTime_>IE&&(this.reconnectDelay_=vs),this.lastConnectionEstablishedTime_=null):(this.log_("Window isn't visible.  Delaying reconnect."),this.reconnectDelay_=this.maxReconnectDelay_,this.lastConnectionAttemptTime_=new Date().getTime());const e=Math.max(0,new Date().getTime()-this.lastConnectionAttemptTime_);let r=Math.max(0,this.reconnectDelay_-e);r=Math.random()*r,this.log_("Trying to reconnect in "+r+"ms"),this.scheduleConnect_(r),this.reconnectDelay_=Math.min(this.maxReconnectDelay_,this.reconnectDelay_*TE)}this.onConnectStatus_(!1)}async establishConnection_(){if(this.shouldReconnect_()){this.log_("Making a connection attempt"),this.lastConnectionAttemptTime_=new Date().getTime(),this.lastConnectionEstablishedTime_=null;const e=this.onDataMessage_.bind(this),r=this.onReady_.bind(this),s=this.onRealtimeDisconnect_.bind(this),a=this.id+":"+zt.nextConnectionId_++,u=this.lastSessionId;let c=!1,f=null;const p=function(){f?f.close():(c=!0,s())},g=function(v){M(f,"sendRequest call when we're not connected not allowed."),f.sendRequest(v)};this.realtime_={close:p,sendRequest:g};const y=this.forceTokenRefresh_;this.forceTokenRefresh_=!1;try{const[v,w]=await Promise.all([this.authTokenProvider_.getToken(y),this.appCheckTokenProvider_.getToken(y)]);c?Qe("getToken() completed but was canceled"):(Qe("getToken() completed. Creating connection."),this.authToken_=v&&v.accessToken,this.appCheckToken_=w&&w.token,f=new yE(a,this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,e,r,s,N=>{rt(N+" ("+this.repoInfo_.toString()+")"),this.interrupt(NE)},u))}catch(v){this.log_("Failed to get token: "+v),c||(this.repoInfo_.nodeAdmin&&rt(v),p())}}}interrupt(e){Qe("Interrupting connection for reason: "+e),this.interruptReasons_[e]=!0,this.realtime_?this.realtime_.close():(this.establishConnectionTimer_&&(clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=null),this.connected_&&this.onRealtimeDisconnect_())}resume(e){Qe("Resuming connection for reason: "+e),delete this.interruptReasons_[e],jc(this.interruptReasons_)&&(this.reconnectDelay_=vs,this.realtime_||this.scheduleConnect_(0))}handleTimestamp_(e){const r=e-new Date().getTime();this.onServerInfoUpdate_({serverTimeOffset:r})}cancelSentTransactions_(){for(let e=0;e<this.outstandingPuts_.length;e++){const r=this.outstandingPuts_[e];r&&"h"in r.request&&r.queued&&(r.onComplete&&r.onComplete("disconnect"),delete this.outstandingPuts_[e],this.outstandingPutCount_--)}this.outstandingPutCount_===0&&(this.outstandingPuts_=[])}onListenRevoked_(e,r){let s;r?s=r.map(u=>Rd(u)).join("$"):s="default";const a=this.removeListen_(e,s);a&&a.onComplete&&a.onComplete("permission_denied")}removeListen_(e,r){const s=new de(e).toString();let a;if(this.listens.has(s)){const u=this.listens.get(s);a=u.get(r),u.delete(r),u.size===0&&this.listens.delete(s)}else a=void 0;return a}onAuthRevoked_(e,r){Qe("Auth token revoked: "+e+"/"+r),this.authToken_=null,this.forceTokenRefresh_=!0,this.realtime_.close(),(e==="invalid_token"||e==="permission_denied")&&(this.invalidAuthTokenCount_++,this.invalidAuthTokenCount_>=ig&&(this.reconnectDelay_=rg,this.authTokenProvider_.notifyForInvalidToken()))}onAppCheckRevoked_(e,r){Qe("App check token revoked: "+e+"/"+r),this.appCheckToken_=null,this.forceTokenRefresh_=!0,(e==="invalid_token"||e==="permission_denied")&&(this.invalidAppCheckTokenCount_++,this.invalidAppCheckTokenCount_>=ig&&this.appCheckTokenProvider_.notifyForInvalidToken())}onSecurityDebugPacket_(e){this.securityDebugCallback_?this.securityDebugCallback_(e):"msg"in e&&console.log("FIREBASE: "+e.msg.replace(`
`,`
FIREBASE: `))}restoreState_(){this.tryAuth(),this.tryAppCheck();for(const e of this.listens.values())for(const r of e.values())this.sendListen_(r);for(let e=0;e<this.outstandingPuts_.length;e++)this.outstandingPuts_[e]&&this.sendPut_(e);for(;this.onDisconnectRequestQueue_.length;){const e=this.onDisconnectRequestQueue_.shift();this.sendOnDisconnect_(e.action,e.pathString,e.data,e.onComplete)}for(let e=0;e<this.outstandingGets_.length;e++)this.outstandingGets_[e]&&this.sendGet_(e)}sendConnectStats_(){const e={};let r="js";e["sdk."+r+"."+g_.replace(/\./g,"-")]=1,Ed()?e["framework.cordova"]=1:a_()&&(e["framework.reactnative"]=1),this.reportStats(e)}shouldReconnect_(){const e=Ra.getInstance().currentlyOnline();return jc(this.interruptReasons_)&&e}}zt.nextPersistentConnectionId_=0;zt.nextConnectionId_=0;/**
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
 */class te{constructor(e,r){this.name=e,this.node=r}static Wrap(e,r){return new te(e,r)}}/**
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
 */class Xa{getCompare(){return this.compare.bind(this)}indexedValueChanged(e,r){const s=new te(nr,e),a=new te(nr,r);return this.compare(s,a)!==0}minPost(){return te.MIN}}/**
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
 */let _a;class H_ extends Xa{static get __EMPTY_NODE(){return _a}static set __EMPTY_NODE(e){_a=e}compare(e,r){return Vr(e.name,r.name)}isDefinedOn(e){throw Ii("KeyIndex.isDefinedOn not expected to be called.")}indexedValueChanged(e,r){return!1}minPost(){return te.MIN}maxPost(){return new te(Rn,_a)}makePost(e,r){return M(typeof e=="string","KeyIndex indexValue must always be a string."),new te(e,_a)}toString(){return".key"}}const hn=new H_;/**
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
 */class ya{constructor(e,r,s,a,u=null){this.isReverse_=a,this.resultGenerator_=u,this.nodeStack_=[];let c=1;for(;!e.isEmpty();)if(e=e,c=r?s(e.key,r):1,a&&(c*=-1),c<0)this.isReverse_?e=e.left:e=e.right;else if(c===0){this.nodeStack_.push(e);break}else this.nodeStack_.push(e),this.isReverse_?e=e.right:e=e.left}getNext(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_.pop(),r;if(this.resultGenerator_?r=this.resultGenerator_(e.key,e.value):r={key:e.key,value:e.value},this.isReverse_)for(e=e.left;!e.isEmpty();)this.nodeStack_.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack_.push(e),e=e.left;return r}hasNext(){return this.nodeStack_.length>0}peek(){if(this.nodeStack_.length===0)return null;const e=this.nodeStack_[this.nodeStack_.length-1];return this.resultGenerator_?this.resultGenerator_(e.key,e.value):{key:e.key,value:e.value}}}class Ge{constructor(e,r,s,a,u){this.key=e,this.value=r,this.color=s??Ge.RED,this.left=a??_t.EMPTY_NODE,this.right=u??_t.EMPTY_NODE}copy(e,r,s,a,u){return new Ge(e??this.key,r??this.value,s??this.color,a??this.left,u??this.right)}count(){return this.left.count()+1+this.right.count()}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||!!e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min_(){return this.left.isEmpty()?this:this.left.min_()}minKey(){return this.min_().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,r,s){let a=this;const u=s(e,a.key);return u<0?a=a.copy(null,null,null,a.left.insert(e,r,s),null):u===0?a=a.copy(null,r,null,null,null):a=a.copy(null,null,null,null,a.right.insert(e,r,s)),a.fixUp_()}removeMin_(){if(this.left.isEmpty())return _t.EMPTY_NODE;let e=this;return!e.left.isRed_()&&!e.left.left.isRed_()&&(e=e.moveRedLeft_()),e=e.copy(null,null,null,e.left.removeMin_(),null),e.fixUp_()}remove(e,r){let s,a;if(s=this,r(e,s.key)<0)!s.left.isEmpty()&&!s.left.isRed_()&&!s.left.left.isRed_()&&(s=s.moveRedLeft_()),s=s.copy(null,null,null,s.left.remove(e,r),null);else{if(s.left.isRed_()&&(s=s.rotateRight_()),!s.right.isEmpty()&&!s.right.isRed_()&&!s.right.left.isRed_()&&(s=s.moveRedRight_()),r(e,s.key)===0){if(s.right.isEmpty())return _t.EMPTY_NODE;a=s.right.min_(),s=s.copy(a.key,a.value,null,null,s.right.removeMin_())}s=s.copy(null,null,null,null,s.right.remove(e,r))}return s.fixUp_()}isRed_(){return this.color}fixUp_(){let e=this;return e.right.isRed_()&&!e.left.isRed_()&&(e=e.rotateLeft_()),e.left.isRed_()&&e.left.left.isRed_()&&(e=e.rotateRight_()),e.left.isRed_()&&e.right.isRed_()&&(e=e.colorFlip_()),e}moveRedLeft_(){let e=this.colorFlip_();return e.right.left.isRed_()&&(e=e.copy(null,null,null,null,e.right.rotateRight_()),e=e.rotateLeft_(),e=e.colorFlip_()),e}moveRedRight_(){let e=this.colorFlip_();return e.left.left.isRed_()&&(e=e.rotateRight_(),e=e.colorFlip_()),e}rotateLeft_(){const e=this.copy(null,null,Ge.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight_(){const e=this.copy(null,null,Ge.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip_(){const e=this.left.copy(null,null,!this.left.color,null,null),r=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,r)}checkMaxDepth_(){const e=this.check_();return Math.pow(2,e)<=this.count()+1}check_(){if(this.isRed_()&&this.left.isRed_())throw new Error("Red node has red child("+this.key+","+this.value+")");if(this.right.isRed_())throw new Error("Right child of ("+this.key+","+this.value+") is red");const e=this.left.check_();if(e!==this.right.check_())throw new Error("Black depths differ");return e+(this.isRed_()?0:1)}}Ge.RED=!0;Ge.BLACK=!1;class RE{copy(e,r,s,a,u){return this}insert(e,r,s){return new Ge(e,r,null)}remove(e,r){return this}count(){return 0}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}check_(){return 0}isRed_(){return!1}}class _t{constructor(e,r=_t.EMPTY_NODE){this.comparator_=e,this.root_=r}insert(e,r){return new _t(this.comparator_,this.root_.insert(e,r,this.comparator_).copy(null,null,Ge.BLACK,null,null))}remove(e){return new _t(this.comparator_,this.root_.remove(e,this.comparator_).copy(null,null,Ge.BLACK,null,null))}get(e){let r,s=this.root_;for(;!s.isEmpty();){if(r=this.comparator_(e,s.key),r===0)return s.value;r<0?s=s.left:r>0&&(s=s.right)}return null}getPredecessorKey(e){let r,s=this.root_,a=null;for(;!s.isEmpty();)if(r=this.comparator_(e,s.key),r===0){if(s.left.isEmpty())return a?a.key:null;for(s=s.left;!s.right.isEmpty();)s=s.right;return s.key}else r<0?s=s.left:r>0&&(a=s,s=s.right);throw new Error("Attempted to find predecessor key for a nonexistent key.  What gives?")}isEmpty(){return this.root_.isEmpty()}count(){return this.root_.count()}minKey(){return this.root_.minKey()}maxKey(){return this.root_.maxKey()}inorderTraversal(e){return this.root_.inorderTraversal(e)}reverseTraversal(e){return this.root_.reverseTraversal(e)}getIterator(e){return new ya(this.root_,null,this.comparator_,!1,e)}getIteratorFrom(e,r){return new ya(this.root_,e,this.comparator_,!1,r)}getReverseIteratorFrom(e,r){return new ya(this.root_,e,this.comparator_,!0,r)}getReverseIterator(e){return new ya(this.root_,null,this.comparator_,!0,e)}}_t.EMPTY_NODE=new RE;/**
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
 */function PE(t,e){return Vr(t.name,e.name)}function Dd(t,e){return Vr(t,e)}/**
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
 */let Jc;function AE(t){Jc=t}const W_=function(t){return typeof t=="number"?"number:"+E_(t):"string:"+t},$_=function(t){if(t.isLeafNode()){const e=t.val();M(typeof e=="string"||typeof e=="number"||typeof e=="object"&&nn(e,".sv"),"Priority must be a string or number.")}else M(t===Jc||t.isEmpty(),"priority of unexpected type.");M(t===Jc||t.getPriority().isEmpty(),"Priority nodes can't have a priority of their own.")};/**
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
 */let sg;class Ke{static set __childrenNodeConstructor(e){sg=e}static get __childrenNodeConstructor(){return sg}constructor(e,r=Ke.__childrenNodeConstructor.EMPTY_NODE){this.value_=e,this.priorityNode_=r,this.lazyHash_=null,M(this.value_!==void 0&&this.value_!==null,"LeafNode shouldn't be created with null/undefined value."),$_(this.priorityNode_)}isLeafNode(){return!0}getPriority(){return this.priorityNode_}updatePriority(e){return new Ke(this.value_,e)}getImmediateChild(e){return e===".priority"?this.priorityNode_:Ke.__childrenNodeConstructor.EMPTY_NODE}getChild(e){return J(e)?this:X(e)===".priority"?this.priorityNode_:Ke.__childrenNodeConstructor.EMPTY_NODE}hasChild(){return!1}getPredecessorChildName(e,r){return null}updateImmediateChild(e,r){return e===".priority"?this.updatePriority(r):r.isEmpty()&&e!==".priority"?this:Ke.__childrenNodeConstructor.EMPTY_NODE.updateImmediateChild(e,r).updatePriority(this.priorityNode_)}updateChild(e,r){const s=X(e);return s===null?r:r.isEmpty()&&s!==".priority"?this:(M(s!==".priority"||rr(e)===1,".priority must be the last token in a path"),this.updateImmediateChild(s,Ke.__childrenNodeConstructor.EMPTY_NODE.updateChild(_e(e),r)))}isEmpty(){return!1}numChildren(){return 0}forEachChild(e,r){return!1}val(e){return e&&!this.getPriority().isEmpty()?{".value":this.getValue(),".priority":this.getPriority().val()}:this.getValue()}hash(){if(this.lazyHash_===null){let e="";this.priorityNode_.isEmpty()||(e+="priority:"+W_(this.priorityNode_.val())+":");const r=typeof this.value_;e+=r+":",r==="number"?e+=E_(this.value_):e+=this.value_,this.lazyHash_=v_(e)}return this.lazyHash_}getValue(){return this.value_}compareTo(e){return e===Ke.__childrenNodeConstructor.EMPTY_NODE?1:e instanceof Ke.__childrenNodeConstructor?-1:(M(e.isLeafNode(),"Unknown node type"),this.compareToLeafNode_(e))}compareToLeafNode_(e){const r=typeof e.value_,s=typeof this.value_,a=Ke.VALUE_TYPE_ORDER.indexOf(r),u=Ke.VALUE_TYPE_ORDER.indexOf(s);return M(a>=0,"Unknown leaf type: "+r),M(u>=0,"Unknown leaf type: "+s),a===u?s==="object"?0:this.value_<e.value_?-1:this.value_===e.value_?0:1:u-a}withIndex(){return this}isIndexed(){return!0}equals(e){if(e===this)return!0;if(e.isLeafNode()){const r=e;return this.value_===r.value_&&this.priorityNode_.equals(r.priorityNode_)}else return!1}}Ke.VALUE_TYPE_ORDER=["object","boolean","number","string"];/**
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
 */let q_,K_;function xE(t){q_=t}function OE(t){K_=t}class ME extends Xa{compare(e,r){const s=e.node.getPriority(),a=r.node.getPriority(),u=s.compareTo(a);return u===0?Vr(e.name,r.name):u}isDefinedOn(e){return!e.getPriority().isEmpty()}indexedValueChanged(e,r){return!e.getPriority().equals(r.getPriority())}minPost(){return te.MIN}maxPost(){return new te(Rn,new Ke("[PRIORITY-POST]",K_))}makePost(e,r){const s=q_(e);return new te(r,new Ke("[PRIORITY-POST]",s))}toString(){return".priority"}}const ke=new ME;/**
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
 */const bE=Math.log(2);class DE{constructor(e){const r=u=>parseInt(Math.log(u)/bE,10),s=u=>parseInt(Array(u+1).join("1"),2);this.count=r(e+1),this.current_=this.count-1;const a=s(this.count);this.bits_=e+1&a}nextBitIsOne(){const e=!(this.bits_&1<<this.current_);return this.current_--,e}}const Pa=function(t,e,r,s){t.sort(e);const a=function(p,g){const y=g-p;let v,w;if(y===0)return null;if(y===1)return v=t[p],w=r?r(v):v,new Ge(w,v.node,Ge.BLACK,null,null);{const N=parseInt(y/2,10)+p,D=a(p,N),U=a(N+1,g);return v=t[N],w=r?r(v):v,new Ge(w,v.node,Ge.BLACK,D,U)}},u=function(p){let g=null,y=null,v=t.length;const w=function(D,U){const z=v-D,he=v;v-=D;const ue=a(z+1,he),re=t[z],Z=r?r(re):re;N(new Ge(Z,re.node,U,null,ue))},N=function(D){g?(g.left=D,g=D):(y=D,g=D)};for(let D=0;D<p.count;++D){const U=p.nextBitIsOne(),z=Math.pow(2,p.count-(D+1));U?w(z,Ge.BLACK):(w(z,Ge.BLACK),w(z,Ge.RED))}return y},c=new DE(t.length),f=u(c);return new _t(s||e,f)};/**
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
 */let Pc;const mi={};class Tn{static get Default(){return M(mi&&ke,"ChildrenNode.ts has not been loaded"),Pc=Pc||new Tn({".priority":mi},{".priority":ke}),Pc}constructor(e,r){this.indexes_=e,this.indexSet_=r}get(e){const r=Ar(this.indexes_,e);if(!r)throw new Error("No index defined for "+e);return r instanceof _t?r:null}hasIndex(e){return nn(this.indexSet_,e.toString())}addIndex(e,r){M(e!==hn,"KeyIndex always exists and isn't meant to be added to the IndexMap.");const s=[];let a=!1;const u=r.getIterator(te.Wrap);let c=u.getNext();for(;c;)a=a||e.isDefinedOn(c.node),s.push(c),c=u.getNext();let f;a?f=Pa(s,e.getCompare()):f=mi;const p=e.toString(),g=Object.assign({},this.indexSet_);g[p]=e;const y=Object.assign({},this.indexes_);return y[p]=f,new Tn(y,g)}addToIndexes(e,r){const s=Ta(this.indexes_,(a,u)=>{const c=Ar(this.indexSet_,u);if(M(c,"Missing index implementation for "+u),a===mi)if(c.isDefinedOn(e.node)){const f=[],p=r.getIterator(te.Wrap);let g=p.getNext();for(;g;)g.name!==e.name&&f.push(g),g=p.getNext();return f.push(e),Pa(f,c.getCompare())}else return mi;else{const f=r.get(e.name);let p=a;return f&&(p=p.remove(new te(e.name,f))),p.insert(e,e.node)}});return new Tn(s,this.indexSet_)}removeFromIndexes(e,r){const s=Ta(this.indexes_,a=>{if(a===mi)return a;{const u=r.get(e.name);return u?a.remove(new te(e.name,u)):a}});return new Tn(s,this.indexSet_)}}/**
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
 */let ws;class K{static get EMPTY_NODE(){return ws||(ws=new K(new _t(Dd),null,Tn.Default))}constructor(e,r,s){this.children_=e,this.priorityNode_=r,this.indexMap_=s,this.lazyHash_=null,this.priorityNode_&&$_(this.priorityNode_),this.children_.isEmpty()&&M(!this.priorityNode_||this.priorityNode_.isEmpty(),"An empty node cannot have a priority")}isLeafNode(){return!1}getPriority(){return this.priorityNode_||ws}updatePriority(e){return this.children_.isEmpty()?this:new K(this.children_,e,this.indexMap_)}getImmediateChild(e){if(e===".priority")return this.getPriority();{const r=this.children_.get(e);return r===null?ws:r}}getChild(e){const r=X(e);return r===null?this:this.getImmediateChild(r).getChild(_e(e))}hasChild(e){return this.children_.get(e)!==null}updateImmediateChild(e,r){if(M(r,"We should always be passing snapshot nodes"),e===".priority")return this.updatePriority(r);{const s=new te(e,r);let a,u;r.isEmpty()?(a=this.children_.remove(e),u=this.indexMap_.removeFromIndexes(s,this.children_)):(a=this.children_.insert(e,r),u=this.indexMap_.addToIndexes(s,this.children_));const c=a.isEmpty()?ws:this.priorityNode_;return new K(a,c,u)}}updateChild(e,r){const s=X(e);if(s===null)return r;{M(X(e)!==".priority"||rr(e)===1,".priority must be the last token in a path");const a=this.getImmediateChild(s).updateChild(_e(e),r);return this.updateImmediateChild(s,a)}}isEmpty(){return this.children_.isEmpty()}numChildren(){return this.children_.count()}val(e){if(this.isEmpty())return null;const r={};let s=0,a=0,u=!0;if(this.forEachChild(ke,(c,f)=>{r[c]=f.val(e),s++,u&&K.INTEGER_REGEXP_.test(c)?a=Math.max(a,Number(c)):u=!1}),!e&&u&&a<2*s){const c=[];for(const f in r)c[f]=r[f];return c}else return e&&!this.getPriority().isEmpty()&&(r[".priority"]=this.getPriority().val()),r}hash(){if(this.lazyHash_===null){let e="";this.getPriority().isEmpty()||(e+="priority:"+W_(this.getPriority().val())+":"),this.forEachChild(ke,(r,s)=>{const a=s.hash();a!==""&&(e+=":"+r+":"+a)}),this.lazyHash_=e===""?"":v_(e)}return this.lazyHash_}getPredecessorChildName(e,r,s){const a=this.resolveIndex_(s);if(a){const u=a.getPredecessorKey(new te(e,r));return u?u.name:null}else return this.children_.getPredecessorKey(e)}getFirstChildName(e){const r=this.resolveIndex_(e);if(r){const s=r.minKey();return s&&s.name}else return this.children_.minKey()}getFirstChild(e){const r=this.getFirstChildName(e);return r?new te(r,this.children_.get(r)):null}getLastChildName(e){const r=this.resolveIndex_(e);if(r){const s=r.maxKey();return s&&s.name}else return this.children_.maxKey()}getLastChild(e){const r=this.getLastChildName(e);return r?new te(r,this.children_.get(r)):null}forEachChild(e,r){const s=this.resolveIndex_(e);return s?s.inorderTraversal(a=>r(a.name,a.node)):this.children_.inorderTraversal(r)}getIterator(e){return this.getIteratorFrom(e.minPost(),e)}getIteratorFrom(e,r){const s=this.resolveIndex_(r);if(s)return s.getIteratorFrom(e,a=>a);{const a=this.children_.getIteratorFrom(e.name,te.Wrap);let u=a.peek();for(;u!=null&&r.compare(u,e)<0;)a.getNext(),u=a.peek();return a}}getReverseIterator(e){return this.getReverseIteratorFrom(e.maxPost(),e)}getReverseIteratorFrom(e,r){const s=this.resolveIndex_(r);if(s)return s.getReverseIteratorFrom(e,a=>a);{const a=this.children_.getReverseIteratorFrom(e.name,te.Wrap);let u=a.peek();for(;u!=null&&r.compare(u,e)>0;)a.getNext(),u=a.peek();return a}}compareTo(e){return this.isEmpty()?e.isEmpty()?0:-1:e.isLeafNode()||e.isEmpty()?1:e===Ks?-1:0}withIndex(e){if(e===hn||this.indexMap_.hasIndex(e))return this;{const r=this.indexMap_.addIndex(e,this.children_);return new K(this.children_,this.priorityNode_,r)}}isIndexed(e){return e===hn||this.indexMap_.hasIndex(e)}equals(e){if(e===this)return!0;if(e.isLeafNode())return!1;{const r=e;if(this.getPriority().equals(r.getPriority()))if(this.children_.count()===r.children_.count()){const s=this.getIterator(ke),a=r.getIterator(ke);let u=s.getNext(),c=a.getNext();for(;u&&c;){if(u.name!==c.name||!u.node.equals(c.node))return!1;u=s.getNext(),c=a.getNext()}return u===null&&c===null}else return!1;else return!1}}resolveIndex_(e){return e===hn?null:this.indexMap_.get(e.toString())}}K.INTEGER_REGEXP_=/^(0|[1-9]\d*)$/;class LE extends K{constructor(){super(new _t(Dd),K.EMPTY_NODE,Tn.Default)}compareTo(e){return e===this?0:1}equals(e){return e===this}getPriority(){return this}getImmediateChild(e){return K.EMPTY_NODE}isEmpty(){return!1}}const Ks=new LE;Object.defineProperties(te,{MIN:{value:new te(nr,K.EMPTY_NODE)},MAX:{value:new te(Rn,Ks)}});H_.__EMPTY_NODE=K.EMPTY_NODE;Ke.__childrenNodeConstructor=K;AE(Ks);OE(Ks);/**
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
 */const FE=!0;function Ae(t,e=null){if(t===null)return K.EMPTY_NODE;if(typeof t=="object"&&".priority"in t&&(e=t[".priority"]),M(e===null||typeof e=="string"||typeof e=="number"||typeof e=="object"&&".sv"in e,"Invalid priority type found: "+typeof e),typeof t=="object"&&".value"in t&&t[".value"]!==null&&(t=t[".value"]),typeof t!="object"||".sv"in t){const r=t;return new Ke(r,Ae(e))}if(!(t instanceof Array)&&FE){const r=[];let s=!1;if(Ye(t,(c,f)=>{if(c.substring(0,1)!=="."){const p=Ae(f);p.isEmpty()||(s=s||!p.getPriority().isEmpty(),r.push(new te(c,p)))}}),r.length===0)return K.EMPTY_NODE;const u=Pa(r,PE,c=>c.name,Dd);if(s){const c=Pa(r,ke.getCompare());return new K(u,Ae(e),new Tn({".priority":c},{".priority":ke}))}else return new K(u,Ae(e),Tn.Default)}else{let r=K.EMPTY_NODE;return Ye(t,(s,a)=>{if(nn(t,s)&&s.substring(0,1)!=="."){const u=Ae(a);(u.isLeafNode()||!u.isEmpty())&&(r=r.updateImmediateChild(s,u))}}),r.updatePriority(Ae(e))}}xE(Ae);/**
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
 */class Ld extends Xa{constructor(e){super(),this.indexPath_=e,M(!J(e)&&X(e)!==".priority","Can't create PathIndex with empty path or .priority key")}extractChild(e){return e.getChild(this.indexPath_)}isDefinedOn(e){return!e.getChild(this.indexPath_).isEmpty()}compare(e,r){const s=this.extractChild(e.node),a=this.extractChild(r.node),u=s.compareTo(a);return u===0?Vr(e.name,r.name):u}makePost(e,r){const s=Ae(e),a=K.EMPTY_NODE.updateChild(this.indexPath_,s);return new te(r,a)}maxPost(){const e=K.EMPTY_NODE.updateChild(this.indexPath_,Ks);return new te(Rn,e)}toString(){return Ds(this.indexPath_,0).join("/")}}/**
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
 */class UE extends Xa{compare(e,r){const s=e.node.compareTo(r.node);return s===0?Vr(e.name,r.name):s}isDefinedOn(e){return!0}indexedValueChanged(e,r){return!e.equals(r)}minPost(){return te.MIN}maxPost(){return te.MAX}makePost(e,r){const s=Ae(e);return new te(r,s)}toString(){return".value"}}const Fd=new UE;/**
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
 */function G_(t){return{type:"value",snapshotNode:t}}function Ei(t,e){return{type:"child_added",snapshotNode:e,childName:t}}function Ls(t,e){return{type:"child_removed",snapshotNode:e,childName:t}}function Fs(t,e,r){return{type:"child_changed",snapshotNode:e,childName:t,oldSnap:r}}function zE(t,e){return{type:"child_moved",snapshotNode:e,childName:t}}/**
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
 */class Ud{constructor(e){this.index_=e}updateChild(e,r,s,a,u,c){M(e.isIndexed(this.index_),"A node must be indexed if only a child is updated");const f=e.getImmediateChild(r);return f.getChild(a).equals(s.getChild(a))&&f.isEmpty()===s.isEmpty()||(c!=null&&(s.isEmpty()?e.hasChild(r)?c.trackChildChange(Ls(r,f)):M(e.isLeafNode(),"A child remove without an old child only makes sense on a leaf node"):f.isEmpty()?c.trackChildChange(Ei(r,s)):c.trackChildChange(Fs(r,s,f))),e.isLeafNode()&&s.isEmpty())?e:e.updateImmediateChild(r,s).withIndex(this.index_)}updateFullNode(e,r,s){return s!=null&&(e.isLeafNode()||e.forEachChild(ke,(a,u)=>{r.hasChild(a)||s.trackChildChange(Ls(a,u))}),r.isLeafNode()||r.forEachChild(ke,(a,u)=>{if(e.hasChild(a)){const c=e.getImmediateChild(a);c.equals(u)||s.trackChildChange(Fs(a,u,c))}else s.trackChildChange(Ei(a,u))})),r.withIndex(this.index_)}updatePriority(e,r){return e.isEmpty()?K.EMPTY_NODE:e.updatePriority(r)}filtersNodes(){return!1}getIndexedFilter(){return this}getIndex(){return this.index_}}/**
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
 */class Us{constructor(e){this.indexedFilter_=new Ud(e.getIndex()),this.index_=e.getIndex(),this.startPost_=Us.getStartPost_(e),this.endPost_=Us.getEndPost_(e),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}getStartPost(){return this.startPost_}getEndPost(){return this.endPost_}matches(e){const r=this.startIsInclusive_?this.index_.compare(this.getStartPost(),e)<=0:this.index_.compare(this.getStartPost(),e)<0,s=this.endIsInclusive_?this.index_.compare(e,this.getEndPost())<=0:this.index_.compare(e,this.getEndPost())<0;return r&&s}updateChild(e,r,s,a,u,c){return this.matches(new te(r,s))||(s=K.EMPTY_NODE),this.indexedFilter_.updateChild(e,r,s,a,u,c)}updateFullNode(e,r,s){r.isLeafNode()&&(r=K.EMPTY_NODE);let a=r.withIndex(this.index_);a=a.updatePriority(K.EMPTY_NODE);const u=this;return r.forEachChild(ke,(c,f)=>{u.matches(new te(c,f))||(a=a.updateImmediateChild(c,K.EMPTY_NODE))}),this.indexedFilter_.updateFullNode(e,a,s)}updatePriority(e,r){return e}filtersNodes(){return!0}getIndexedFilter(){return this.indexedFilter_}getIndex(){return this.index_}static getStartPost_(e){if(e.hasStart()){const r=e.getIndexStartName();return e.getIndex().makePost(e.getIndexStartValue(),r)}else return e.getIndex().minPost()}static getEndPost_(e){if(e.hasEnd()){const r=e.getIndexEndName();return e.getIndex().makePost(e.getIndexEndValue(),r)}else return e.getIndex().maxPost()}}/**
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
 */class BE{constructor(e){this.withinDirectionalStart=r=>this.reverse_?this.withinEndPost(r):this.withinStartPost(r),this.withinDirectionalEnd=r=>this.reverse_?this.withinStartPost(r):this.withinEndPost(r),this.withinStartPost=r=>{const s=this.index_.compare(this.rangedFilter_.getStartPost(),r);return this.startIsInclusive_?s<=0:s<0},this.withinEndPost=r=>{const s=this.index_.compare(r,this.rangedFilter_.getEndPost());return this.endIsInclusive_?s<=0:s<0},this.rangedFilter_=new Us(e),this.index_=e.getIndex(),this.limit_=e.getLimit(),this.reverse_=!e.isViewFromLeft(),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}updateChild(e,r,s,a,u,c){return this.rangedFilter_.matches(new te(r,s))||(s=K.EMPTY_NODE),e.getImmediateChild(r).equals(s)?e:e.numChildren()<this.limit_?this.rangedFilter_.getIndexedFilter().updateChild(e,r,s,a,u,c):this.fullLimitUpdateChild_(e,r,s,u,c)}updateFullNode(e,r,s){let a;if(r.isLeafNode()||r.isEmpty())a=K.EMPTY_NODE.withIndex(this.index_);else if(this.limit_*2<r.numChildren()&&r.isIndexed(this.index_)){a=K.EMPTY_NODE.withIndex(this.index_);let u;this.reverse_?u=r.getReverseIteratorFrom(this.rangedFilter_.getEndPost(),this.index_):u=r.getIteratorFrom(this.rangedFilter_.getStartPost(),this.index_);let c=0;for(;u.hasNext()&&c<this.limit_;){const f=u.getNext();if(this.withinDirectionalStart(f))if(this.withinDirectionalEnd(f))a=a.updateImmediateChild(f.name,f.node),c++;else break;else continue}}else{a=r.withIndex(this.index_),a=a.updatePriority(K.EMPTY_NODE);let u;this.reverse_?u=a.getReverseIterator(this.index_):u=a.getIterator(this.index_);let c=0;for(;u.hasNext();){const f=u.getNext();c<this.limit_&&this.withinDirectionalStart(f)&&this.withinDirectionalEnd(f)?c++:a=a.updateImmediateChild(f.name,K.EMPTY_NODE)}}return this.rangedFilter_.getIndexedFilter().updateFullNode(e,a,s)}updatePriority(e,r){return e}filtersNodes(){return!0}getIndexedFilter(){return this.rangedFilter_.getIndexedFilter()}getIndex(){return this.index_}fullLimitUpdateChild_(e,r,s,a,u){let c;if(this.reverse_){const v=this.index_.getCompare();c=(w,N)=>v(N,w)}else c=this.index_.getCompare();const f=e;M(f.numChildren()===this.limit_,"");const p=new te(r,s),g=this.reverse_?f.getFirstChild(this.index_):f.getLastChild(this.index_),y=this.rangedFilter_.matches(p);if(f.hasChild(r)){const v=f.getImmediateChild(r);let w=a.getChildAfterChild(this.index_,g,this.reverse_);for(;w!=null&&(w.name===r||f.hasChild(w.name));)w=a.getChildAfterChild(this.index_,w,this.reverse_);const N=w==null?1:c(w,p);if(y&&!s.isEmpty()&&N>=0)return u!=null&&u.trackChildChange(Fs(r,s,v)),f.updateImmediateChild(r,s);{u!=null&&u.trackChildChange(Ls(r,v));const U=f.updateImmediateChild(r,K.EMPTY_NODE);return w!=null&&this.rangedFilter_.matches(w)?(u!=null&&u.trackChildChange(Ei(w.name,w.node)),U.updateImmediateChild(w.name,w.node)):U}}else return s.isEmpty()?e:y&&c(g,p)>=0?(u!=null&&(u.trackChildChange(Ls(g.name,g.node)),u.trackChildChange(Ei(r,s))),f.updateImmediateChild(r,s).updateImmediateChild(g.name,K.EMPTY_NODE)):e}}/**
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
 */class Ja{constructor(){this.limitSet_=!1,this.startSet_=!1,this.startNameSet_=!1,this.startAfterSet_=!1,this.endSet_=!1,this.endNameSet_=!1,this.endBeforeSet_=!1,this.limit_=0,this.viewFrom_="",this.indexStartValue_=null,this.indexStartName_="",this.indexEndValue_=null,this.indexEndName_="",this.index_=ke}hasStart(){return this.startSet_}isViewFromLeft(){return this.viewFrom_===""?this.startSet_:this.viewFrom_==="l"}getIndexStartValue(){return M(this.startSet_,"Only valid if start has been set"),this.indexStartValue_}getIndexStartName(){return M(this.startSet_,"Only valid if start has been set"),this.startNameSet_?this.indexStartName_:nr}hasEnd(){return this.endSet_}getIndexEndValue(){return M(this.endSet_,"Only valid if end has been set"),this.indexEndValue_}getIndexEndName(){return M(this.endSet_,"Only valid if end has been set"),this.endNameSet_?this.indexEndName_:Rn}hasLimit(){return this.limitSet_}hasAnchoredLimit(){return this.limitSet_&&this.viewFrom_!==""}getLimit(){return M(this.limitSet_,"Only valid if limit has been set"),this.limit_}getIndex(){return this.index_}loadsAllData(){return!(this.startSet_||this.endSet_||this.limitSet_)}isDefault(){return this.loadsAllData()&&this.index_===ke}copy(){const e=new Ja;return e.limitSet_=this.limitSet_,e.limit_=this.limit_,e.startSet_=this.startSet_,e.startAfterSet_=this.startAfterSet_,e.indexStartValue_=this.indexStartValue_,e.startNameSet_=this.startNameSet_,e.indexStartName_=this.indexStartName_,e.endSet_=this.endSet_,e.endBeforeSet_=this.endBeforeSet_,e.indexEndValue_=this.indexEndValue_,e.endNameSet_=this.endNameSet_,e.indexEndName_=this.indexEndName_,e.index_=this.index_,e.viewFrom_=this.viewFrom_,e}}function VE(t){return t.loadsAllData()?new Ud(t.getIndex()):t.hasLimit()?new BE(t):new Us(t)}function jE(t,e){const r=t.copy();return r.limitSet_=!0,r.limit_=e,r.viewFrom_="l",r}function HE(t,e){const r=t.copy();return r.limitSet_=!0,r.limit_=e,r.viewFrom_="r",r}function Zc(t,e,r){const s=t.copy();return s.startSet_=!0,e===void 0&&(e=null),s.indexStartValue_=e,r!=null?(s.startNameSet_=!0,s.indexStartName_=r):(s.startNameSet_=!1,s.indexStartName_=""),s}function WE(t,e,r){let s;return t.index_===hn||r?s=Zc(t,e,r):s=Zc(t,e,Rn),s.startAfterSet_=!0,s}function ed(t,e,r){const s=t.copy();return s.endSet_=!0,e===void 0&&(e=null),s.indexEndValue_=e,r!==void 0?(s.endNameSet_=!0,s.indexEndName_=r):(s.endNameSet_=!1,s.indexEndName_=""),s}function $E(t,e,r){let s;return t.index_===hn||r?s=ed(t,e,r):s=ed(t,e,nr),s.endBeforeSet_=!0,s}function Za(t,e){const r=t.copy();return r.index_=e,r}function og(t){const e={};if(t.isDefault())return e;let r;if(t.index_===ke?r="$priority":t.index_===Fd?r="$value":t.index_===hn?r="$key":(M(t.index_ instanceof Ld,"Unrecognized index type!"),r=t.index_.toString()),e.orderBy=je(r),t.startSet_){const s=t.startAfterSet_?"startAfter":"startAt";e[s]=je(t.indexStartValue_),t.startNameSet_&&(e[s]+=","+je(t.indexStartName_))}if(t.endSet_){const s=t.endBeforeSet_?"endBefore":"endAt";e[s]=je(t.indexEndValue_),t.endNameSet_&&(e[s]+=","+je(t.indexEndName_))}return t.limitSet_&&(t.isViewFromLeft()?e.limitToFirst=t.limit_:e.limitToLast=t.limit_),e}function ag(t){const e={};if(t.startSet_&&(e.sp=t.indexStartValue_,t.startNameSet_&&(e.sn=t.indexStartName_),e.sin=!t.startAfterSet_),t.endSet_&&(e.ep=t.indexEndValue_,t.endNameSet_&&(e.en=t.indexEndName_),e.ein=!t.endBeforeSet_),t.limitSet_){e.l=t.limit_;let r=t.viewFrom_;r===""&&(t.isViewFromLeft()?r="l":r="r"),e.vf=r}return t.index_!==ke&&(e.i=t.index_.toString()),e}/**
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
 */class Aa extends z_{reportStats(e){throw new Error("Method not implemented.")}static getListenId_(e,r){return r!==void 0?"tag$"+r:(M(e._queryParams.isDefault(),"should have a tag if it's not a default query."),e._path.toString())}constructor(e,r,s,a){super(),this.repoInfo_=e,this.onDataUpdate_=r,this.authTokenProvider_=s,this.appCheckTokenProvider_=a,this.log_=qs("p:rest:"),this.listens_={}}listen(e,r,s,a){const u=e._path.toString();this.log_("Listen called for "+u+" "+e._queryIdentifier);const c=Aa.getListenId_(e,s),f={};this.listens_[c]=f;const p=og(e._queryParams);this.restRequest_(u+".json",p,(g,y)=>{let v=y;if(g===404&&(v=null,g=null),g===null&&this.onDataUpdate_(u,v,!1,s),Ar(this.listens_,c)===f){let w;g?g===401?w="permission_denied":w="rest_error:"+g:w="ok",a(w,null)}})}unlisten(e,r){const s=Aa.getListenId_(e,r);delete this.listens_[s]}get(e){const r=og(e._queryParams),s=e._path.toString(),a=new Nt;return this.restRequest_(s+".json",r,(u,c)=>{let f=c;u===404&&(f=null,u=null),u===null?(this.onDataUpdate_(s,f,!1,null),a.resolve(f)):a.reject(new Error(f))}),a.promise}refreshAuthToken(e){}restRequest_(e,r={},s){return r.format="export",Promise.all([this.authTokenProvider_.getToken(!1),this.appCheckTokenProvider_.getToken(!1)]).then(([a,u])=>{a&&a.accessToken&&(r.auth=a.accessToken),u&&u.token&&(r.ac=u.token);const c=(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host+e+"?ns="+this.repoInfo_.namespace+Cd(r);this.log_("Sending REST request for "+c);const f=new XMLHttpRequest;f.onreadystatechange=()=>{if(s&&f.readyState===4){this.log_("REST Response for "+c+" received. status:",f.status,"response:",f.responseText);let p=null;if(f.status>=200&&f.status<300){try{p=Os(f.responseText)}catch{rt("Failed to parse JSON response for "+c+": "+f.responseText)}s(null,p)}else f.status!==401&&f.status!==404&&rt("Got unsuccessful REST response for "+c+" Status: "+f.status),s(f.status);s=null}},f.open("GET",c,!0),f.send()})}}/**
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
 */class qE{constructor(){this.rootNode_=K.EMPTY_NODE}getNode(e){return this.rootNode_.getChild(e)}updateSnapshot(e,r){this.rootNode_=this.rootNode_.updateChild(e,r)}}/**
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
 */function xa(){return{value:null,children:new Map}}function Pi(t,e,r){if(J(e))t.value=r,t.children.clear();else if(t.value!==null)t.value=t.value.updateChild(e,r);else{const s=X(e);t.children.has(s)||t.children.set(s,xa());const a=t.children.get(s);e=_e(e),Pi(a,e,r)}}function td(t,e){if(J(e))return t.value=null,t.children.clear(),!0;if(t.value!==null){if(t.value.isLeafNode())return!1;{const r=t.value;return t.value=null,r.forEachChild(ke,(s,a)=>{Pi(t,new de(s),a)}),td(t,e)}}else if(t.children.size>0){const r=X(e);return e=_e(e),t.children.has(r)&&td(t.children.get(r),e)&&t.children.delete(r),t.children.size===0}else return!0}function nd(t,e,r){t.value!==null?r(e,t.value):KE(t,(s,a)=>{const u=new de(e.toString()+"/"+s);nd(a,u,r)})}function KE(t,e){t.children.forEach((r,s)=>{e(s,r)})}/**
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
 */class GE{constructor(e){this.collection_=e,this.last_=null}get(){const e=this.collection_.get(),r=Object.assign({},e);return this.last_&&Ye(this.last_,(s,a)=>{r[s]=r[s]-a}),this.last_=e,r}}/**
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
 */const lg=10*1e3,QE=30*1e3,YE=300*1e3;class XE{constructor(e,r){this.server_=r,this.statsToReport_={},this.statsListener_=new GE(e);const s=lg+(QE-lg)*Math.random();Ss(this.reportStats_.bind(this),Math.floor(s))}reportStats_(){const e=this.statsListener_.get(),r={};let s=!1;Ye(e,(a,u)=>{u>0&&nn(this.statsToReport_,a)&&(r[a]=u,s=!0)}),s&&this.server_.reportStats(r),Ss(this.reportStats_.bind(this),Math.floor(Math.random()*2*YE))}}/**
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
 */var Xt;(function(t){t[t.OVERWRITE=0]="OVERWRITE",t[t.MERGE=1]="MERGE",t[t.ACK_USER_WRITE=2]="ACK_USER_WRITE",t[t.LISTEN_COMPLETE=3]="LISTEN_COMPLETE"})(Xt||(Xt={}));function zd(){return{fromUser:!0,fromServer:!1,queryId:null,tagged:!1}}function Bd(){return{fromUser:!1,fromServer:!0,queryId:null,tagged:!1}}function Vd(t){return{fromUser:!1,fromServer:!0,queryId:t,tagged:!0}}/**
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
 */class Oa{constructor(e,r,s){this.path=e,this.affectedTree=r,this.revert=s,this.type=Xt.ACK_USER_WRITE,this.source=zd()}operationForChild(e){if(J(this.path)){if(this.affectedTree.value!=null)return M(this.affectedTree.children.isEmpty(),"affectedTree should not have overlapping affected paths."),this;{const r=this.affectedTree.subtree(new de(e));return new Oa(le(),r,this.revert)}}else return M(X(this.path)===e,"operationForChild called for unrelated child."),new Oa(_e(this.path),this.affectedTree,this.revert)}}/**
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
 */class zs{constructor(e,r){this.source=e,this.path=r,this.type=Xt.LISTEN_COMPLETE}operationForChild(e){return J(this.path)?new zs(this.source,le()):new zs(this.source,_e(this.path))}}/**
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
 */class Or{constructor(e,r,s){this.source=e,this.path=r,this.snap=s,this.type=Xt.OVERWRITE}operationForChild(e){return J(this.path)?new Or(this.source,le(),this.snap.getImmediateChild(e)):new Or(this.source,_e(this.path),this.snap)}}/**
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
 */class Ci{constructor(e,r,s){this.source=e,this.path=r,this.children=s,this.type=Xt.MERGE}operationForChild(e){if(J(this.path)){const r=this.children.subtree(new de(e));return r.isEmpty()?null:r.value?new Or(this.source,le(),r.value):new Ci(this.source,le(),r)}else return M(X(this.path)===e,"Can't get a merge for a child not on the path of the operation"),new Ci(this.source,_e(this.path),this.children)}toString(){return"Operation("+this.path+": "+this.source.toString()+" merge: "+this.children.toString()+")"}}/**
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
 */class ir{constructor(e,r,s){this.node_=e,this.fullyInitialized_=r,this.filtered_=s}isFullyInitialized(){return this.fullyInitialized_}isFiltered(){return this.filtered_}isCompleteForPath(e){if(J(e))return this.isFullyInitialized()&&!this.filtered_;const r=X(e);return this.isCompleteForChild(r)}isCompleteForChild(e){return this.isFullyInitialized()&&!this.filtered_||this.node_.hasChild(e)}getNode(){return this.node_}}/**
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
 */class JE{constructor(e){this.query_=e,this.index_=this.query_._queryParams.getIndex()}}function ZE(t,e,r,s){const a=[],u=[];return e.forEach(c=>{c.type==="child_changed"&&t.index_.indexedValueChanged(c.oldSnap,c.snapshotNode)&&u.push(zE(c.childName,c.snapshotNode))}),ks(t,a,"child_removed",e,s,r),ks(t,a,"child_added",e,s,r),ks(t,a,"child_moved",u,s,r),ks(t,a,"child_changed",e,s,r),ks(t,a,"value",e,s,r),a}function ks(t,e,r,s,a,u){const c=s.filter(f=>f.type===r);c.sort((f,p)=>tC(t,f,p)),c.forEach(f=>{const p=eC(t,f,u);a.forEach(g=>{g.respondsTo(f.type)&&e.push(g.createEvent(p,t.query_))})})}function eC(t,e,r){return e.type==="value"||e.type==="child_removed"||(e.prevName=r.getPredecessorChildName(e.childName,e.snapshotNode,t.index_)),e}function tC(t,e,r){if(e.childName==null||r.childName==null)throw Ii("Should only compare child_ events.");const s=new te(e.childName,e.snapshotNode),a=new te(r.childName,r.snapshotNode);return t.index_.compare(s,a)}/**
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
 */function el(t,e){return{eventCache:t,serverCache:e}}function Ts(t,e,r,s){return el(new ir(e,r,s),t.serverCache)}function Q_(t,e,r,s){return el(t.eventCache,new ir(e,r,s))}function Ma(t){return t.eventCache.isFullyInitialized()?t.eventCache.getNode():null}function Mr(t){return t.serverCache.isFullyInitialized()?t.serverCache.getNode():null}/**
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
 */let Ac;const nC=()=>(Ac||(Ac=new _t(Uk)),Ac);class we{static fromObject(e){let r=new we(null);return Ye(e,(s,a)=>{r=r.set(new de(s),a)}),r}constructor(e,r=nC()){this.value=e,this.children=r}isEmpty(){return this.value===null&&this.children.isEmpty()}findRootMostMatchingPathAndValue(e,r){if(this.value!=null&&r(this.value))return{path:le(),value:this.value};if(J(e))return null;{const s=X(e),a=this.children.get(s);if(a!==null){const u=a.findRootMostMatchingPathAndValue(_e(e),r);return u!=null?{path:Ie(new de(s),u.path),value:u.value}:null}else return null}}findRootMostValueAndPath(e){return this.findRootMostMatchingPathAndValue(e,()=>!0)}subtree(e){if(J(e))return this;{const r=X(e),s=this.children.get(r);return s!==null?s.subtree(_e(e)):new we(null)}}set(e,r){if(J(e))return new we(r,this.children);{const s=X(e),u=(this.children.get(s)||new we(null)).set(_e(e),r),c=this.children.insert(s,u);return new we(this.value,c)}}remove(e){if(J(e))return this.children.isEmpty()?new we(null):new we(null,this.children);{const r=X(e),s=this.children.get(r);if(s){const a=s.remove(_e(e));let u;return a.isEmpty()?u=this.children.remove(r):u=this.children.insert(r,a),this.value===null&&u.isEmpty()?new we(null):new we(this.value,u)}else return this}}get(e){if(J(e))return this.value;{const r=X(e),s=this.children.get(r);return s?s.get(_e(e)):null}}setTree(e,r){if(J(e))return r;{const s=X(e),u=(this.children.get(s)||new we(null)).setTree(_e(e),r);let c;return u.isEmpty()?c=this.children.remove(s):c=this.children.insert(s,u),new we(this.value,c)}}fold(e){return this.fold_(le(),e)}fold_(e,r){const s={};return this.children.inorderTraversal((a,u)=>{s[a]=u.fold_(Ie(e,a),r)}),r(e,this.value,s)}findOnPath(e,r){return this.findOnPath_(e,le(),r)}findOnPath_(e,r,s){const a=this.value?s(r,this.value):!1;if(a)return a;if(J(e))return null;{const u=X(e),c=this.children.get(u);return c?c.findOnPath_(_e(e),Ie(r,u),s):null}}foreachOnPath(e,r){return this.foreachOnPath_(e,le(),r)}foreachOnPath_(e,r,s){if(J(e))return this;{this.value&&s(r,this.value);const a=X(e),u=this.children.get(a);return u?u.foreachOnPath_(_e(e),Ie(r,a),s):new we(null)}}foreach(e){this.foreach_(le(),e)}foreach_(e,r){this.children.inorderTraversal((s,a)=>{a.foreach_(Ie(e,s),r)}),this.value&&r(e,this.value)}foreachChild(e){this.children.inorderTraversal((r,s)=>{s.value&&e(r,s.value)})}}/**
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
 */class en{constructor(e){this.writeTree_=e}static empty(){return new en(new we(null))}}function Is(t,e,r){if(J(e))return new en(new we(r));{const s=t.writeTree_.findRootMostValueAndPath(e);if(s!=null){const a=s.path;let u=s.value;const c=lt(a,e);return u=u.updateChild(c,r),new en(t.writeTree_.set(a,u))}else{const a=new we(r),u=t.writeTree_.setTree(e,a);return new en(u)}}}function rd(t,e,r){let s=t;return Ye(r,(a,u)=>{s=Is(s,Ie(e,a),u)}),s}function ug(t,e){if(J(e))return en.empty();{const r=t.writeTree_.setTree(e,new we(null));return new en(r)}}function id(t,e){return jr(t,e)!=null}function jr(t,e){const r=t.writeTree_.findRootMostValueAndPath(e);return r!=null?t.writeTree_.get(r.path).getChild(lt(r.path,e)):null}function cg(t){const e=[],r=t.writeTree_.value;return r!=null?r.isLeafNode()||r.forEachChild(ke,(s,a)=>{e.push(new te(s,a))}):t.writeTree_.children.inorderTraversal((s,a)=>{a.value!=null&&e.push(new te(s,a.value))}),e}function er(t,e){if(J(e))return t;{const r=jr(t,e);return r!=null?new en(new we(r)):new en(t.writeTree_.subtree(e))}}function sd(t){return t.writeTree_.isEmpty()}function Si(t,e){return Y_(le(),t.writeTree_,e)}function Y_(t,e,r){if(e.value!=null)return r.updateChild(t,e.value);{let s=null;return e.children.inorderTraversal((a,u)=>{a===".priority"?(M(u.value!==null,"Priority writes must always be leaf nodes"),s=u.value):r=Y_(Ie(t,a),u,r)}),!r.getChild(t).isEmpty()&&s!==null&&(r=r.updateChild(Ie(t,".priority"),s)),r}}/**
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
 */function tl(t,e){return ey(e,t)}function rC(t,e,r,s,a){M(s>t.lastWriteId,"Stacking an older write on top of newer ones"),a===void 0&&(a=!0),t.allWrites.push({path:e,snap:r,writeId:s,visible:a}),a&&(t.visibleWrites=Is(t.visibleWrites,e,r)),t.lastWriteId=s}function iC(t,e,r,s){M(s>t.lastWriteId,"Stacking an older merge on top of newer ones"),t.allWrites.push({path:e,children:r,writeId:s,visible:!0}),t.visibleWrites=rd(t.visibleWrites,e,r),t.lastWriteId=s}function sC(t,e){for(let r=0;r<t.allWrites.length;r++){const s=t.allWrites[r];if(s.writeId===e)return s}return null}function oC(t,e){const r=t.allWrites.findIndex(f=>f.writeId===e);M(r>=0,"removeWrite called with nonexistent writeId.");const s=t.allWrites[r];t.allWrites.splice(r,1);let a=s.visible,u=!1,c=t.allWrites.length-1;for(;a&&c>=0;){const f=t.allWrites[c];f.visible&&(c>=r&&aC(f,s.path)?a=!1:Ut(s.path,f.path)&&(u=!0)),c--}if(a){if(u)return lC(t),!0;if(s.snap)t.visibleWrites=ug(t.visibleWrites,s.path);else{const f=s.children;Ye(f,p=>{t.visibleWrites=ug(t.visibleWrites,Ie(s.path,p))})}return!0}else return!1}function aC(t,e){if(t.snap)return Ut(t.path,e);for(const r in t.children)if(t.children.hasOwnProperty(r)&&Ut(Ie(t.path,r),e))return!0;return!1}function lC(t){t.visibleWrites=X_(t.allWrites,uC,le()),t.allWrites.length>0?t.lastWriteId=t.allWrites[t.allWrites.length-1].writeId:t.lastWriteId=-1}function uC(t){return t.visible}function X_(t,e,r){let s=en.empty();for(let a=0;a<t.length;++a){const u=t[a];if(e(u)){const c=u.path;let f;if(u.snap)Ut(r,c)?(f=lt(r,c),s=Is(s,f,u.snap)):Ut(c,r)&&(f=lt(c,r),s=Is(s,le(),u.snap.getChild(f)));else if(u.children){if(Ut(r,c))f=lt(r,c),s=rd(s,f,u.children);else if(Ut(c,r))if(f=lt(c,r),J(f))s=rd(s,le(),u.children);else{const p=Ar(u.children,X(f));if(p){const g=p.getChild(_e(f));s=Is(s,le(),g)}}}else throw Ii("WriteRecord should have .snap or .children")}}return s}function J_(t,e,r,s,a){if(!s&&!a){const u=jr(t.visibleWrites,e);if(u!=null)return u;{const c=er(t.visibleWrites,e);if(sd(c))return r;if(r==null&&!id(c,le()))return null;{const f=r||K.EMPTY_NODE;return Si(c,f)}}}else{const u=er(t.visibleWrites,e);if(!a&&sd(u))return r;if(!a&&r==null&&!id(u,le()))return null;{const c=function(g){return(g.visible||a)&&(!s||!~s.indexOf(g.writeId))&&(Ut(g.path,e)||Ut(e,g.path))},f=X_(t.allWrites,c,e),p=r||K.EMPTY_NODE;return Si(f,p)}}}function cC(t,e,r){let s=K.EMPTY_NODE;const a=jr(t.visibleWrites,e);if(a)return a.isLeafNode()||a.forEachChild(ke,(u,c)=>{s=s.updateImmediateChild(u,c)}),s;if(r){const u=er(t.visibleWrites,e);return r.forEachChild(ke,(c,f)=>{const p=Si(er(u,new de(c)),f);s=s.updateImmediateChild(c,p)}),cg(u).forEach(c=>{s=s.updateImmediateChild(c.name,c.node)}),s}else{const u=er(t.visibleWrites,e);return cg(u).forEach(c=>{s=s.updateImmediateChild(c.name,c.node)}),s}}function dC(t,e,r,s,a){M(s||a,"Either existingEventSnap or existingServerSnap must exist");const u=Ie(e,r);if(id(t.visibleWrites,u))return null;{const c=er(t.visibleWrites,u);return sd(c)?a.getChild(r):Si(c,a.getChild(r))}}function hC(t,e,r,s){const a=Ie(e,r),u=jr(t.visibleWrites,a);if(u!=null)return u;if(s.isCompleteForChild(r)){const c=er(t.visibleWrites,a);return Si(c,s.getNode().getImmediateChild(r))}else return null}function fC(t,e){return jr(t.visibleWrites,e)}function pC(t,e,r,s,a,u,c){let f;const p=er(t.visibleWrites,e),g=jr(p,le());if(g!=null)f=g;else if(r!=null)f=Si(p,r);else return[];if(f=f.withIndex(c),!f.isEmpty()&&!f.isLeafNode()){const y=[],v=c.getCompare(),w=u?f.getReverseIteratorFrom(s,c):f.getIteratorFrom(s,c);let N=w.getNext();for(;N&&y.length<a;)v(N,s)!==0&&y.push(N),N=w.getNext();return y}else return[]}function mC(){return{visibleWrites:en.empty(),allWrites:[],lastWriteId:-1}}function ba(t,e,r,s){return J_(t.writeTree,t.treePath,e,r,s)}function jd(t,e){return cC(t.writeTree,t.treePath,e)}function dg(t,e,r,s){return dC(t.writeTree,t.treePath,e,r,s)}function Da(t,e){return fC(t.writeTree,Ie(t.treePath,e))}function gC(t,e,r,s,a,u){return pC(t.writeTree,t.treePath,e,r,s,a,u)}function Hd(t,e,r){return hC(t.writeTree,t.treePath,e,r)}function Z_(t,e){return ey(Ie(t.treePath,e),t.writeTree)}function ey(t,e){return{treePath:t,writeTree:e}}/**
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
 */class _C{constructor(){this.changeMap=new Map}trackChildChange(e){const r=e.type,s=e.childName;M(r==="child_added"||r==="child_changed"||r==="child_removed","Only child changes supported for tracking"),M(s!==".priority","Only non-priority child changes can be tracked.");const a=this.changeMap.get(s);if(a){const u=a.type;if(r==="child_added"&&u==="child_removed")this.changeMap.set(s,Fs(s,e.snapshotNode,a.snapshotNode));else if(r==="child_removed"&&u==="child_added")this.changeMap.delete(s);else if(r==="child_removed"&&u==="child_changed")this.changeMap.set(s,Ls(s,a.oldSnap));else if(r==="child_changed"&&u==="child_added")this.changeMap.set(s,Ei(s,e.snapshotNode));else if(r==="child_changed"&&u==="child_changed")this.changeMap.set(s,Fs(s,e.snapshotNode,a.oldSnap));else throw Ii("Illegal combination of changes: "+e+" occurred after "+a)}else this.changeMap.set(s,e)}getChanges(){return Array.from(this.changeMap.values())}}/**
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
 */class yC{getCompleteChild(e){return null}getChildAfterChild(e,r,s){return null}}const ty=new yC;class Wd{constructor(e,r,s=null){this.writes_=e,this.viewCache_=r,this.optCompleteServerCache_=s}getCompleteChild(e){const r=this.viewCache_.eventCache;if(r.isCompleteForChild(e))return r.getNode().getImmediateChild(e);{const s=this.optCompleteServerCache_!=null?new ir(this.optCompleteServerCache_,!0,!1):this.viewCache_.serverCache;return Hd(this.writes_,e,s)}}getChildAfterChild(e,r,s){const a=this.optCompleteServerCache_!=null?this.optCompleteServerCache_:Mr(this.viewCache_),u=gC(this.writes_,a,r,1,s,e);return u.length===0?null:u[0]}}/**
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
 */function vC(t){return{filter:t}}function wC(t,e){M(e.eventCache.getNode().isIndexed(t.filter.getIndex()),"Event snap not indexed"),M(e.serverCache.getNode().isIndexed(t.filter.getIndex()),"Server snap not indexed")}function kC(t,e,r,s,a){const u=new _C;let c,f;if(r.type===Xt.OVERWRITE){const g=r;g.source.fromUser?c=od(t,e,g.path,g.snap,s,a,u):(M(g.source.fromServer,"Unknown source."),f=g.source.tagged||e.serverCache.isFiltered()&&!J(g.path),c=La(t,e,g.path,g.snap,s,a,f,u))}else if(r.type===Xt.MERGE){const g=r;g.source.fromUser?c=CC(t,e,g.path,g.children,s,a,u):(M(g.source.fromServer,"Unknown source."),f=g.source.tagged||e.serverCache.isFiltered(),c=ad(t,e,g.path,g.children,s,a,f,u))}else if(r.type===Xt.ACK_USER_WRITE){const g=r;g.revert?c=IC(t,e,g.path,s,a,u):c=SC(t,e,g.path,g.affectedTree,s,a,u)}else if(r.type===Xt.LISTEN_COMPLETE)c=TC(t,e,r.path,s,u);else throw Ii("Unknown operation type: "+r.type);const p=u.getChanges();return EC(e,c,p),{viewCache:c,changes:p}}function EC(t,e,r){const s=e.eventCache;if(s.isFullyInitialized()){const a=s.getNode().isLeafNode()||s.getNode().isEmpty(),u=Ma(t);(r.length>0||!t.eventCache.isFullyInitialized()||a&&!s.getNode().equals(u)||!s.getNode().getPriority().equals(u.getPriority()))&&r.push(G_(Ma(e)))}}function ny(t,e,r,s,a,u){const c=e.eventCache;if(Da(s,r)!=null)return e;{let f,p;if(J(r))if(M(e.serverCache.isFullyInitialized(),"If change path is empty, we must have complete server data"),e.serverCache.isFiltered()){const g=Mr(e),y=g instanceof K?g:K.EMPTY_NODE,v=jd(s,y);f=t.filter.updateFullNode(e.eventCache.getNode(),v,u)}else{const g=ba(s,Mr(e));f=t.filter.updateFullNode(e.eventCache.getNode(),g,u)}else{const g=X(r);if(g===".priority"){M(rr(r)===1,"Can't have a priority with additional path components");const y=c.getNode();p=e.serverCache.getNode();const v=dg(s,r,y,p);v!=null?f=t.filter.updatePriority(y,v):f=c.getNode()}else{const y=_e(r);let v;if(c.isCompleteForChild(g)){p=e.serverCache.getNode();const w=dg(s,r,c.getNode(),p);w!=null?v=c.getNode().getImmediateChild(g).updateChild(y,w):v=c.getNode().getImmediateChild(g)}else v=Hd(s,g,e.serverCache);v!=null?f=t.filter.updateChild(c.getNode(),g,v,y,a,u):f=c.getNode()}}return Ts(e,f,c.isFullyInitialized()||J(r),t.filter.filtersNodes())}}function La(t,e,r,s,a,u,c,f){const p=e.serverCache;let g;const y=c?t.filter:t.filter.getIndexedFilter();if(J(r))g=y.updateFullNode(p.getNode(),s,null);else if(y.filtersNodes()&&!p.isFiltered()){const N=p.getNode().updateChild(r,s);g=y.updateFullNode(p.getNode(),N,null)}else{const N=X(r);if(!p.isCompleteForPath(r)&&rr(r)>1)return e;const D=_e(r),z=p.getNode().getImmediateChild(N).updateChild(D,s);N===".priority"?g=y.updatePriority(p.getNode(),z):g=y.updateChild(p.getNode(),N,z,D,ty,null)}const v=Q_(e,g,p.isFullyInitialized()||J(r),y.filtersNodes()),w=new Wd(a,v,u);return ny(t,v,r,a,w,f)}function od(t,e,r,s,a,u,c){const f=e.eventCache;let p,g;const y=new Wd(a,e,u);if(J(r))g=t.filter.updateFullNode(e.eventCache.getNode(),s,c),p=Ts(e,g,!0,t.filter.filtersNodes());else{const v=X(r);if(v===".priority")g=t.filter.updatePriority(e.eventCache.getNode(),s),p=Ts(e,g,f.isFullyInitialized(),f.isFiltered());else{const w=_e(r),N=f.getNode().getImmediateChild(v);let D;if(J(w))D=s;else{const U=y.getCompleteChild(v);U!=null?Od(w)===".priority"&&U.getChild(V_(w)).isEmpty()?D=U:D=U.updateChild(w,s):D=K.EMPTY_NODE}if(N.equals(D))p=e;else{const U=t.filter.updateChild(f.getNode(),v,D,w,y,c);p=Ts(e,U,f.isFullyInitialized(),t.filter.filtersNodes())}}}return p}function hg(t,e){return t.eventCache.isCompleteForChild(e)}function CC(t,e,r,s,a,u,c){let f=e;return s.foreach((p,g)=>{const y=Ie(r,p);hg(e,X(y))&&(f=od(t,f,y,g,a,u,c))}),s.foreach((p,g)=>{const y=Ie(r,p);hg(e,X(y))||(f=od(t,f,y,g,a,u,c))}),f}function fg(t,e,r){return r.foreach((s,a)=>{e=e.updateChild(s,a)}),e}function ad(t,e,r,s,a,u,c,f){if(e.serverCache.getNode().isEmpty()&&!e.serverCache.isFullyInitialized())return e;let p=e,g;J(r)?g=s:g=new we(null).setTree(r,s);const y=e.serverCache.getNode();return g.children.inorderTraversal((v,w)=>{if(y.hasChild(v)){const N=e.serverCache.getNode().getImmediateChild(v),D=fg(t,N,w);p=La(t,p,new de(v),D,a,u,c,f)}}),g.children.inorderTraversal((v,w)=>{const N=!e.serverCache.isCompleteForChild(v)&&w.value===null;if(!y.hasChild(v)&&!N){const D=e.serverCache.getNode().getImmediateChild(v),U=fg(t,D,w);p=La(t,p,new de(v),U,a,u,c,f)}}),p}function SC(t,e,r,s,a,u,c){if(Da(a,r)!=null)return e;const f=e.serverCache.isFiltered(),p=e.serverCache;if(s.value!=null){if(J(r)&&p.isFullyInitialized()||p.isCompleteForPath(r))return La(t,e,r,p.getNode().getChild(r),a,u,f,c);if(J(r)){let g=new we(null);return p.getNode().forEachChild(hn,(y,v)=>{g=g.set(new de(y),v)}),ad(t,e,r,g,a,u,f,c)}else return e}else{let g=new we(null);return s.foreach((y,v)=>{const w=Ie(r,y);p.isCompleteForPath(w)&&(g=g.set(y,p.getNode().getChild(w)))}),ad(t,e,r,g,a,u,f,c)}}function TC(t,e,r,s,a){const u=e.serverCache,c=Q_(e,u.getNode(),u.isFullyInitialized()||J(r),u.isFiltered());return ny(t,c,r,s,ty,a)}function IC(t,e,r,s,a,u){let c;if(Da(s,r)!=null)return e;{const f=new Wd(s,e,a),p=e.eventCache.getNode();let g;if(J(r)||X(r)===".priority"){let y;if(e.serverCache.isFullyInitialized())y=ba(s,Mr(e));else{const v=e.serverCache.getNode();M(v instanceof K,"serverChildren would be complete if leaf node"),y=jd(s,v)}y=y,g=t.filter.updateFullNode(p,y,u)}else{const y=X(r);let v=Hd(s,y,e.serverCache);v==null&&e.serverCache.isCompleteForChild(y)&&(v=p.getImmediateChild(y)),v!=null?g=t.filter.updateChild(p,y,v,_e(r),f,u):e.eventCache.getNode().hasChild(y)?g=t.filter.updateChild(p,y,K.EMPTY_NODE,_e(r),f,u):g=p,g.isEmpty()&&e.serverCache.isFullyInitialized()&&(c=ba(s,Mr(e)),c.isLeafNode()&&(g=t.filter.updateFullNode(g,c,u)))}return c=e.serverCache.isFullyInitialized()||Da(s,le())!=null,Ts(e,g,c,t.filter.filtersNodes())}}/**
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
 */class NC{constructor(e,r){this.query_=e,this.eventRegistrations_=[];const s=this.query_._queryParams,a=new Ud(s.getIndex()),u=VE(s);this.processor_=vC(u);const c=r.serverCache,f=r.eventCache,p=a.updateFullNode(K.EMPTY_NODE,c.getNode(),null),g=u.updateFullNode(K.EMPTY_NODE,f.getNode(),null),y=new ir(p,c.isFullyInitialized(),a.filtersNodes()),v=new ir(g,f.isFullyInitialized(),u.filtersNodes());this.viewCache_=el(v,y),this.eventGenerator_=new JE(this.query_)}get query(){return this.query_}}function RC(t){return t.viewCache_.serverCache.getNode()}function PC(t){return Ma(t.viewCache_)}function AC(t,e){const r=Mr(t.viewCache_);return r&&(t.query._queryParams.loadsAllData()||!J(e)&&!r.getImmediateChild(X(e)).isEmpty())?r.getChild(e):null}function pg(t){return t.eventRegistrations_.length===0}function xC(t,e){t.eventRegistrations_.push(e)}function mg(t,e,r){const s=[];if(r){M(e==null,"A cancel should cancel all event registrations.");const a=t.query._path;t.eventRegistrations_.forEach(u=>{const c=u.createCancelEvent(r,a);c&&s.push(c)})}if(e){let a=[];for(let u=0;u<t.eventRegistrations_.length;++u){const c=t.eventRegistrations_[u];if(!c.matches(e))a.push(c);else if(e.hasAnyCallback()){a=a.concat(t.eventRegistrations_.slice(u+1));break}}t.eventRegistrations_=a}else t.eventRegistrations_=[];return s}function gg(t,e,r,s){e.type===Xt.MERGE&&e.source.queryId!==null&&(M(Mr(t.viewCache_),"We should always have a full cache before handling merges"),M(Ma(t.viewCache_),"Missing event cache, even though we have a server cache"));const a=t.viewCache_,u=kC(t.processor_,a,e,r,s);return wC(t.processor_,u.viewCache),M(u.viewCache.serverCache.isFullyInitialized()||!a.serverCache.isFullyInitialized(),"Once a server snap is complete, it should never go back"),t.viewCache_=u.viewCache,ry(t,u.changes,u.viewCache.eventCache.getNode(),null)}function OC(t,e){const r=t.viewCache_.eventCache,s=[];return r.getNode().isLeafNode()||r.getNode().forEachChild(ke,(u,c)=>{s.push(Ei(u,c))}),r.isFullyInitialized()&&s.push(G_(r.getNode())),ry(t,s,r.getNode(),e)}function ry(t,e,r,s){const a=s?[s]:t.eventRegistrations_;return ZE(t.eventGenerator_,e,r,a)}/**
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
 */let Fa;class iy{constructor(){this.views=new Map}}function MC(t){M(!Fa,"__referenceConstructor has already been defined"),Fa=t}function bC(){return M(Fa,"Reference.ts has not been loaded"),Fa}function DC(t){return t.views.size===0}function $d(t,e,r,s){const a=e.source.queryId;if(a!==null){const u=t.views.get(a);return M(u!=null,"SyncTree gave us an op for an invalid query."),gg(u,e,r,s)}else{let u=[];for(const c of t.views.values())u=u.concat(gg(c,e,r,s));return u}}function sy(t,e,r,s,a){const u=e._queryIdentifier,c=t.views.get(u);if(!c){let f=ba(r,a?s:null),p=!1;f?p=!0:s instanceof K?(f=jd(r,s),p=!1):(f=K.EMPTY_NODE,p=!1);const g=el(new ir(f,p,!1),new ir(s,a,!1));return new NC(e,g)}return c}function LC(t,e,r,s,a,u){const c=sy(t,e,s,a,u);return t.views.has(e._queryIdentifier)||t.views.set(e._queryIdentifier,c),xC(c,r),OC(c,r)}function FC(t,e,r,s){const a=e._queryIdentifier,u=[];let c=[];const f=sr(t);if(a==="default")for(const[p,g]of t.views.entries())c=c.concat(mg(g,r,s)),pg(g)&&(t.views.delete(p),g.query._queryParams.loadsAllData()||u.push(g.query));else{const p=t.views.get(a);p&&(c=c.concat(mg(p,r,s)),pg(p)&&(t.views.delete(a),p.query._queryParams.loadsAllData()||u.push(p.query)))}return f&&!sr(t)&&u.push(new(bC())(e._repo,e._path)),{removed:u,events:c}}function oy(t){const e=[];for(const r of t.views.values())r.query._queryParams.loadsAllData()||e.push(r);return e}function tr(t,e){let r=null;for(const s of t.views.values())r=r||AC(s,e);return r}function ay(t,e){if(e._queryParams.loadsAllData())return nl(t);{const s=e._queryIdentifier;return t.views.get(s)}}function ly(t,e){return ay(t,e)!=null}function sr(t){return nl(t)!=null}function nl(t){for(const e of t.views.values())if(e.query._queryParams.loadsAllData())return e;return null}/**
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
 */let Ua;function UC(t){M(!Ua,"__referenceConstructor has already been defined"),Ua=t}function zC(){return M(Ua,"Reference.ts has not been loaded"),Ua}let BC=1;class _g{constructor(e){this.listenProvider_=e,this.syncPointTree_=new we(null),this.pendingWriteTree_=mC(),this.tagToQueryMap=new Map,this.queryToTagMap=new Map}}function qd(t,e,r,s,a){return rC(t.pendingWriteTree_,e,r,s,a),a?Ai(t,new Or(zd(),e,r)):[]}function VC(t,e,r,s){iC(t.pendingWriteTree_,e,r,s);const a=we.fromObject(r);return Ai(t,new Ci(zd(),e,a))}function Jn(t,e,r=!1){const s=sC(t.pendingWriteTree_,e);if(oC(t.pendingWriteTree_,e)){let u=new we(null);return s.snap!=null?u=u.set(le(),!0):Ye(s.children,c=>{u=u.set(new de(c),!0)}),Ai(t,new Oa(s.path,u,r))}else return[]}function Gs(t,e,r){return Ai(t,new Or(Bd(),e,r))}function jC(t,e,r){const s=we.fromObject(r);return Ai(t,new Ci(Bd(),e,s))}function HC(t,e){return Ai(t,new zs(Bd(),e))}function WC(t,e,r){const s=Kd(t,r);if(s){const a=Gd(s),u=a.path,c=a.queryId,f=lt(u,e),p=new zs(Vd(c),f);return Qd(t,u,p)}else return[]}function za(t,e,r,s,a=!1){const u=e._path,c=t.syncPointTree_.get(u);let f=[];if(c&&(e._queryIdentifier==="default"||ly(c,e))){const p=FC(c,e,r,s);DC(c)&&(t.syncPointTree_=t.syncPointTree_.remove(u));const g=p.removed;if(f=p.events,!a){const y=g.findIndex(w=>w._queryParams.loadsAllData())!==-1,v=t.syncPointTree_.findOnPath(u,(w,N)=>sr(N));if(y&&!v){const w=t.syncPointTree_.subtree(u);if(!w.isEmpty()){const N=KC(w);for(let D=0;D<N.length;++D){const U=N[D],z=U.query,he=hy(t,U);t.listenProvider_.startListening(Ns(z),Bs(t,z),he.hashFn,he.onComplete)}}}!v&&g.length>0&&!s&&(y?t.listenProvider_.stopListening(Ns(e),null):g.forEach(w=>{const N=t.queryToTagMap.get(il(w));t.listenProvider_.stopListening(Ns(w),N)}))}GC(t,g)}return f}function uy(t,e,r,s){const a=Kd(t,s);if(a!=null){const u=Gd(a),c=u.path,f=u.queryId,p=lt(c,e),g=new Or(Vd(f),p,r);return Qd(t,c,g)}else return[]}function $C(t,e,r,s){const a=Kd(t,s);if(a){const u=Gd(a),c=u.path,f=u.queryId,p=lt(c,e),g=we.fromObject(r),y=new Ci(Vd(f),p,g);return Qd(t,c,y)}else return[]}function ld(t,e,r,s=!1){const a=e._path;let u=null,c=!1;t.syncPointTree_.foreachOnPath(a,(w,N)=>{const D=lt(w,a);u=u||tr(N,D),c=c||sr(N)});let f=t.syncPointTree_.get(a);f?(c=c||sr(f),u=u||tr(f,le())):(f=new iy,t.syncPointTree_=t.syncPointTree_.set(a,f));let p;u!=null?p=!0:(p=!1,u=K.EMPTY_NODE,t.syncPointTree_.subtree(a).foreachChild((N,D)=>{const U=tr(D,le());U&&(u=u.updateImmediateChild(N,U))}));const g=ly(f,e);if(!g&&!e._queryParams.loadsAllData()){const w=il(e);M(!t.queryToTagMap.has(w),"View does not exist, but we have a tag");const N=QC();t.queryToTagMap.set(w,N),t.tagToQueryMap.set(N,w)}const y=tl(t.pendingWriteTree_,a);let v=LC(f,e,r,y,u,p);if(!g&&!c&&!s){const w=ay(f,e);v=v.concat(YC(t,e,w))}return v}function rl(t,e,r){const a=t.pendingWriteTree_,u=t.syncPointTree_.findOnPath(e,(c,f)=>{const p=lt(c,e),g=tr(f,p);if(g)return g});return J_(a,e,u,r,!0)}function qC(t,e){const r=e._path;let s=null;t.syncPointTree_.foreachOnPath(r,(g,y)=>{const v=lt(g,r);s=s||tr(y,v)});let a=t.syncPointTree_.get(r);a?s=s||tr(a,le()):(a=new iy,t.syncPointTree_=t.syncPointTree_.set(r,a));const u=s!=null,c=u?new ir(s,!0,!1):null,f=tl(t.pendingWriteTree_,e._path),p=sy(a,e,f,u?c.getNode():K.EMPTY_NODE,u);return PC(p)}function Ai(t,e){return cy(e,t.syncPointTree_,null,tl(t.pendingWriteTree_,le()))}function cy(t,e,r,s){if(J(t.path))return dy(t,e,r,s);{const a=e.get(le());r==null&&a!=null&&(r=tr(a,le()));let u=[];const c=X(t.path),f=t.operationForChild(c),p=e.children.get(c);if(p&&f){const g=r?r.getImmediateChild(c):null,y=Z_(s,c);u=u.concat(cy(f,p,g,y))}return a&&(u=u.concat($d(a,t,s,r))),u}}function dy(t,e,r,s){const a=e.get(le());r==null&&a!=null&&(r=tr(a,le()));let u=[];return e.children.inorderTraversal((c,f)=>{const p=r?r.getImmediateChild(c):null,g=Z_(s,c),y=t.operationForChild(c);y&&(u=u.concat(dy(y,f,p,g)))}),a&&(u=u.concat($d(a,t,s,r))),u}function hy(t,e){const r=e.query,s=Bs(t,r);return{hashFn:()=>(RC(e)||K.EMPTY_NODE).hash(),onComplete:a=>{if(a==="ok")return s?WC(t,r._path,s):HC(t,r._path);{const u=Vk(a,r);return za(t,r,null,u)}}}}function Bs(t,e){const r=il(e);return t.queryToTagMap.get(r)}function il(t){return t._path.toString()+"$"+t._queryIdentifier}function Kd(t,e){return t.tagToQueryMap.get(e)}function Gd(t){const e=t.indexOf("$");return M(e!==-1&&e<t.length-1,"Bad queryKey."),{queryId:t.substr(e+1),path:new de(t.substr(0,e))}}function Qd(t,e,r){const s=t.syncPointTree_.get(e);M(s,"Missing sync point for query tag that we're tracking");const a=tl(t.pendingWriteTree_,e);return $d(s,r,a,null)}function KC(t){return t.fold((e,r,s)=>{if(r&&sr(r))return[nl(r)];{let a=[];return r&&(a=oy(r)),Ye(s,(u,c)=>{a=a.concat(c)}),a}})}function Ns(t){return t._queryParams.loadsAllData()&&!t._queryParams.isDefault()?new(zC())(t._repo,t._path):t}function GC(t,e){for(let r=0;r<e.length;++r){const s=e[r];if(!s._queryParams.loadsAllData()){const a=il(s),u=t.queryToTagMap.get(a);t.queryToTagMap.delete(a),t.tagToQueryMap.delete(u)}}}function QC(){return BC++}function YC(t,e,r){const s=e._path,a=Bs(t,e),u=hy(t,r),c=t.listenProvider_.startListening(Ns(e),a,u.hashFn,u.onComplete),f=t.syncPointTree_.subtree(s);if(a)M(!sr(f.value),"If we're adding a query, it shouldn't be shadowed");else{const p=f.fold((g,y,v)=>{if(!J(g)&&y&&sr(y))return[nl(y).query];{let w=[];return y&&(w=w.concat(oy(y).map(N=>N.query))),Ye(v,(N,D)=>{w=w.concat(D)}),w}});for(let g=0;g<p.length;++g){const y=p[g];t.listenProvider_.stopListening(Ns(y),Bs(t,y))}}return c}/**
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
 */class Yd{constructor(e){this.node_=e}getImmediateChild(e){const r=this.node_.getImmediateChild(e);return new Yd(r)}node(){return this.node_}}class Xd{constructor(e,r){this.syncTree_=e,this.path_=r}getImmediateChild(e){const r=Ie(this.path_,e);return new Xd(this.syncTree_,r)}node(){return rl(this.syncTree_,this.path_)}}const XC=function(t){return t=t||{},t.timestamp=t.timestamp||new Date().getTime(),t},yg=function(t,e,r){if(!t||typeof t!="object")return t;if(M(".sv"in t,"Unexpected leaf node or priority contents"),typeof t[".sv"]=="string")return JC(t[".sv"],e,r);if(typeof t[".sv"]=="object")return ZC(t[".sv"],e);M(!1,"Unexpected server value: "+JSON.stringify(t,null,2))},JC=function(t,e,r){switch(t){case"timestamp":return r.timestamp;default:M(!1,"Unexpected server value: "+t)}},ZC=function(t,e,r){t.hasOwnProperty("increment")||M(!1,"Unexpected server value: "+JSON.stringify(t,null,2));const s=t.increment;typeof s!="number"&&M(!1,"Unexpected increment value: "+s);const a=e.node();if(M(a!==null&&typeof a<"u","Expected ChildrenNode.EMPTY_NODE for nulls"),!a.isLeafNode())return s;const c=a.getValue();return typeof c!="number"?s:c+s},fy=function(t,e,r,s){return Zd(e,new Xd(r,t),s)},Jd=function(t,e,r){return Zd(t,new Yd(e),r)};function Zd(t,e,r){const s=t.getPriority().val(),a=yg(s,e.getImmediateChild(".priority"),r);let u;if(t.isLeafNode()){const c=t,f=yg(c.getValue(),e,r);return f!==c.getValue()||a!==c.getPriority().val()?new Ke(f,Ae(a)):t}else{const c=t;return u=c,a!==c.getPriority().val()&&(u=u.updatePriority(new Ke(a))),c.forEachChild(ke,(f,p)=>{const g=Zd(p,e.getImmediateChild(f),r);g!==p&&(u=u.updateImmediateChild(f,g))}),u}}/**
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
 */class eh{constructor(e="",r=null,s={children:{},childCount:0}){this.name=e,this.parent=r,this.node=s}}function sl(t,e){let r=e instanceof de?e:new de(e),s=t,a=X(r);for(;a!==null;){const u=Ar(s.node.children,a)||{children:{},childCount:0};s=new eh(a,s,u),r=_e(r),a=X(r)}return s}function Hr(t){return t.node.value}function th(t,e){t.node.value=e,ud(t)}function py(t){return t.node.childCount>0}function e2(t){return Hr(t)===void 0&&!py(t)}function ol(t,e){Ye(t.node.children,(r,s)=>{e(new eh(r,t,s))})}function my(t,e,r,s){r&&e(t),ol(t,a=>{my(a,e,!0)})}function t2(t,e,r){let s=t.parent;for(;s!==null;){if(e(s))return!0;s=s.parent}return!1}function Qs(t){return new de(t.parent===null?t.name:Qs(t.parent)+"/"+t.name)}function ud(t){t.parent!==null&&n2(t.parent,t.name,t)}function n2(t,e,r){const s=e2(r),a=nn(t.node.children,e);s&&a?(delete t.node.children[e],t.node.childCount--,ud(t)):!s&&!a&&(t.node.children[e]=r.node,t.node.childCount++,ud(t))}/**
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
 */const r2=/[\[\].#$\/\u0000-\u001F\u007F]/,i2=/[\[\].#$\u0000-\u001F\u007F]/,xc=10*1024*1024,al=function(t){return typeof t=="string"&&t.length!==0&&!r2.test(t)},gy=function(t){return typeof t=="string"&&t.length!==0&&!i2.test(t)},s2=function(t){return t&&(t=t.replace(/^\/*\.info(\/|$)/,"/")),gy(t)},Vs=function(t){return t===null||typeof t=="string"||typeof t=="number"&&!Ya(t)||t&&typeof t=="object"&&nn(t,".sv")},pn=function(t,e,r,s){s&&e===void 0||Ys(xr(t,"value"),e,r)},Ys=function(t,e,r){const s=r instanceof de?new kE(r,t):r;if(e===void 0)throw new Error(t+"contains undefined "+Sr(s));if(typeof e=="function")throw new Error(t+"contains a function "+Sr(s)+" with contents = "+e.toString());if(Ya(e))throw new Error(t+"contains "+e.toString()+" "+Sr(s));if(typeof e=="string"&&e.length>xc/3&&Ga(e)>xc)throw new Error(t+"contains a string greater than "+xc+" utf8 bytes "+Sr(s)+" ('"+e.substring(0,50)+"...')");if(e&&typeof e=="object"){let a=!1,u=!1;if(Ye(e,(c,f)=>{if(c===".value")a=!0;else if(c!==".priority"&&c!==".sv"&&(u=!0,!al(c)))throw new Error(t+" contains an invalid key ("+c+") "+Sr(s)+`.  Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`);EE(s,c),Ys(t,f,s),CE(s)}),a&&u)throw new Error(t+' contains ".value" child '+Sr(s)+" in addition to actual children.")}},o2=function(t,e){let r,s;for(r=0;r<e.length;r++){s=e[r];const u=Ds(s);for(let c=0;c<u.length;c++)if(!(u[c]===".priority"&&c===u.length-1)){if(!al(u[c]))throw new Error(t+"contains an invalid key ("+u[c]+") in path "+s.toString()+`. Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`)}}e.sort(wE);let a=null;for(r=0;r<e.length;r++){if(s=e[r],a!==null&&Ut(a,s))throw new Error(t+"contains a path "+a.toString()+" that is ancestor of another path "+s.toString());a=s}},_y=function(t,e,r,s){const a=xr(t,"values");if(!(e&&typeof e=="object")||Array.isArray(e))throw new Error(a+" must be an object containing the children to replace.");const u=[];Ye(e,(c,f)=>{const p=new de(c);if(Ys(a,f,Ie(r,p)),Od(p)===".priority"&&!Vs(f))throw new Error(a+"contains an invalid value for '"+p.toString()+"', which must be a valid Firebase priority (a string, finite number, server value, or null).");u.push(p)}),o2(a,u)},nh=function(t,e,r){if(Ya(e))throw new Error(xr(t,"priority")+"is "+e.toString()+", but must be a valid Firebase priority (a string, finite number, server value, or null).");if(!Vs(e))throw new Error(xr(t,"priority")+"must be a valid Firebase priority (a string, finite number, server value, or null).")},Xs=function(t,e,r,s){if(r!==void 0&&!al(r))throw new Error(xr(t,e)+'was an invalid key = "'+r+`".  Firebase keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]").`)},ll=function(t,e,r,s){if(!(s&&r===void 0)&&!gy(r))throw new Error(xr(t,e)+'was an invalid path = "'+r+`". Paths must be non-empty strings and can't contain ".", "#", "$", "[", or "]"`)},a2=function(t,e,r,s){r&&(r=r.replace(/^\/*\.info(\/|$)/,"/")),ll(t,e,r,s)},Jt=function(t,e){if(X(e)===".info")throw new Error(t+" failed = Can't modify data under /.info/")},yy=function(t,e){const r=e.path.toString();if(typeof e.repoInfo.host!="string"||e.repoInfo.host.length===0||!al(e.repoInfo.namespace)&&e.repoInfo.host.split(":")[0]!=="localhost"||r.length!==0&&!s2(r))throw new Error(xr(t,"url")+`must be a valid firebase URL and the path can't contain ".", "#", "$", "[", or "]".`)};/**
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
 */class l2{constructor(){this.eventLists_=[],this.recursionDepth_=0}}function ul(t,e){let r=null;for(let s=0;s<e.length;s++){const a=e[s],u=a.getPath();r!==null&&!Md(u,r.path)&&(t.eventLists_.push(r),r=null),r===null&&(r={events:[],path:u}),r.events.push(a)}r&&t.eventLists_.push(r)}function vy(t,e,r){ul(t,r),wy(t,s=>Md(s,e))}function Pt(t,e,r){ul(t,r),wy(t,s=>Ut(s,e)||Ut(e,s))}function wy(t,e){t.recursionDepth_++;let r=!0;for(let s=0;s<t.eventLists_.length;s++){const a=t.eventLists_[s];if(a){const u=a.path;e(u)?(u2(t.eventLists_[s]),t.eventLists_[s]=null):r=!1}}r&&(t.eventLists_=[]),t.recursionDepth_--}function u2(t){for(let e=0;e<t.events.length;e++){const r=t.events[e];if(r!==null){t.events[e]=null;const s=r.getEventRunner();Rr&&Qe("event: "+r.toString()),Ri(s)}}}/**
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
 */const ky="repo_interrupt",c2=25;class d2{constructor(e,r,s,a){this.repoInfo_=e,this.forceRestClient_=r,this.authTokenProvider_=s,this.appCheckProvider_=a,this.dataUpdateCount=0,this.statsListener_=null,this.eventQueue_=new l2,this.nextWriteId_=1,this.interceptServerDataCallback_=null,this.onDisconnect_=xa(),this.transactionQueueTree_=new eh,this.persistentConnection_=null,this.key=this.repoInfo_.toURLString()}toString(){return(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host}}function h2(t,e,r){if(t.stats_=Ad(t.repoInfo_),t.forceRestClient_||$k())t.server_=new Aa(t.repoInfo_,(s,a,u,c)=>{vg(t,s,a,u,c)},t.authTokenProvider_,t.appCheckProvider_),setTimeout(()=>wg(t,!0),0);else{if(typeof r<"u"&&r!==null){if(typeof r!="object")throw new Error("Only objects are supported for option databaseAuthVariableOverride");try{je(r)}catch(s){throw new Error("Invalid authOverride provided: "+s)}}t.persistentConnection_=new zt(t.repoInfo_,e,(s,a,u,c)=>{vg(t,s,a,u,c)},s=>{wg(t,s)},s=>{f2(t,s)},t.authTokenProvider_,t.appCheckProvider_,r),t.server_=t.persistentConnection_}t.authTokenProvider_.addTokenChangeListener(s=>{t.server_.refreshAuthToken(s)}),t.appCheckProvider_.addTokenChangeListener(s=>{t.server_.refreshAppCheckToken(s.token)}),t.statsReporter_=Yk(t.repoInfo_,()=>new XE(t.stats_,t.server_)),t.infoData_=new qE,t.infoSyncTree_=new _g({startListening:(s,a,u,c)=>{let f=[];const p=t.infoData_.getNode(s._path);return p.isEmpty()||(f=Gs(t.infoSyncTree_,s._path,p),setTimeout(()=>{c("ok")},0)),f},stopListening:()=>{}}),rh(t,"connected",!1),t.serverSyncTree_=new _g({startListening:(s,a,u,c)=>(t.server_.listen(s,u,a,(f,p)=>{const g=c(f,p);Pt(t.eventQueue_,s._path,g)}),[]),stopListening:(s,a)=>{t.server_.unlisten(s,a)}})}function Ey(t){const r=t.infoData_.getNode(new de(".info/serverTimeOffset")).val()||0;return new Date().getTime()+r}function Js(t){return XC({timestamp:Ey(t)})}function vg(t,e,r,s,a){t.dataUpdateCount++;const u=new de(e);r=t.interceptServerDataCallback_?t.interceptServerDataCallback_(e,r):r;let c=[];if(a)if(s){const p=Ta(r,g=>Ae(g));c=$C(t.serverSyncTree_,u,p,a)}else{const p=Ae(r);c=uy(t.serverSyncTree_,u,p,a)}else if(s){const p=Ta(r,g=>Ae(g));c=jC(t.serverSyncTree_,u,p)}else{const p=Ae(r);c=Gs(t.serverSyncTree_,u,p)}let f=u;c.length>0&&(f=Ti(t,u)),Pt(t.eventQueue_,f,c)}function wg(t,e){rh(t,"connected",e),e===!1&&g2(t)}function f2(t,e){Ye(e,(r,s)=>{rh(t,r,s)})}function rh(t,e,r){const s=new de("/.info/"+e),a=Ae(r);t.infoData_.updateSnapshot(s,a);const u=Gs(t.infoSyncTree_,s,a);Pt(t.eventQueue_,s,u)}function cl(t){return t.nextWriteId_++}function p2(t,e,r){const s=qC(t.serverSyncTree_,e);return s!=null?Promise.resolve(s):t.server_.get(e).then(a=>{const u=Ae(a).withIndex(e._queryParams.getIndex());ld(t.serverSyncTree_,e,r,!0);let c;if(e._queryParams.loadsAllData())c=Gs(t.serverSyncTree_,e._path,u);else{const f=Bs(t.serverSyncTree_,e);c=uy(t.serverSyncTree_,e._path,u,f)}return Pt(t.eventQueue_,e._path,c),za(t.serverSyncTree_,e,r,null,!0),u},a=>(xi(t,"get for query "+je(e)+" failed: "+a),Promise.reject(new Error(a))))}function ih(t,e,r,s,a){xi(t,"set",{path:e.toString(),value:r,priority:s});const u=Js(t),c=Ae(r,s),f=rl(t.serverSyncTree_,e),p=Jd(c,f,u),g=cl(t),y=qd(t.serverSyncTree_,e,p,g,!0);ul(t.eventQueue_,y),t.server_.put(e.toString(),c.val(!0),(w,N)=>{const D=w==="ok";D||rt("set at "+e+" failed: "+w);const U=Jn(t.serverSyncTree_,g,!D);Pt(t.eventQueue_,e,U),or(t,a,w,N)});const v=oh(t,e);Ti(t,v),Pt(t.eventQueue_,v,[])}function m2(t,e,r,s){xi(t,"update",{path:e.toString(),value:r});let a=!0;const u=Js(t),c={};if(Ye(r,(f,p)=>{a=!1,c[f]=fy(Ie(e,f),Ae(p),t.serverSyncTree_,u)}),a)Qe("update() called with empty data.  Don't do anything."),or(t,s,"ok",void 0);else{const f=cl(t),p=VC(t.serverSyncTree_,e,c,f);ul(t.eventQueue_,p),t.server_.merge(e.toString(),r,(g,y)=>{const v=g==="ok";v||rt("update at "+e+" failed: "+g);const w=Jn(t.serverSyncTree_,f,!v),N=w.length>0?Ti(t,e):e;Pt(t.eventQueue_,N,w),or(t,s,g,y)}),Ye(r,g=>{const y=oh(t,Ie(e,g));Ti(t,y)}),Pt(t.eventQueue_,e,[])}}function g2(t){xi(t,"onDisconnectEvents");const e=Js(t),r=xa();nd(t.onDisconnect_,le(),(a,u)=>{const c=fy(a,u,t.serverSyncTree_,e);Pi(r,a,c)});let s=[];nd(r,le(),(a,u)=>{s=s.concat(Gs(t.serverSyncTree_,a,u));const c=oh(t,a);Ti(t,c)}),t.onDisconnect_=xa(),Pt(t.eventQueue_,le(),s)}function _2(t,e,r){t.server_.onDisconnectCancel(e.toString(),(s,a)=>{s==="ok"&&td(t.onDisconnect_,e),or(t,r,s,a)})}function kg(t,e,r,s){const a=Ae(r);t.server_.onDisconnectPut(e.toString(),a.val(!0),(u,c)=>{u==="ok"&&Pi(t.onDisconnect_,e,a),or(t,s,u,c)})}function y2(t,e,r,s,a){const u=Ae(r,s);t.server_.onDisconnectPut(e.toString(),u.val(!0),(c,f)=>{c==="ok"&&Pi(t.onDisconnect_,e,u),or(t,a,c,f)})}function v2(t,e,r,s){if(jc(r)){Qe("onDisconnect().update() called with empty data.  Don't do anything."),or(t,s,"ok",void 0);return}t.server_.onDisconnectMerge(e.toString(),r,(a,u)=>{a==="ok"&&Ye(r,(c,f)=>{const p=Ae(f);Pi(t.onDisconnect_,Ie(e,c),p)}),or(t,s,a,u)})}function w2(t,e,r){let s;X(e._path)===".info"?s=ld(t.infoSyncTree_,e,r):s=ld(t.serverSyncTree_,e,r),vy(t.eventQueue_,e._path,s)}function cd(t,e,r){let s;X(e._path)===".info"?s=za(t.infoSyncTree_,e,r):s=za(t.serverSyncTree_,e,r),vy(t.eventQueue_,e._path,s)}function Cy(t){t.persistentConnection_&&t.persistentConnection_.interrupt(ky)}function k2(t){t.persistentConnection_&&t.persistentConnection_.resume(ky)}function xi(t,...e){let r="";t.persistentConnection_&&(r=t.persistentConnection_.id+":"),Qe(r,...e)}function or(t,e,r,s){e&&Ri(()=>{if(r==="ok")e(null);else{const a=(r||"error").toUpperCase();let u=a;s&&(u+=": "+s);const c=new Error(u);c.code=a,e(c)}})}function E2(t,e,r,s,a,u){xi(t,"transaction on "+e);const c={path:e,update:r,onComplete:s,status:null,order:y_(),applyLocally:u,retryCount:0,unwatcher:a,abortReason:null,currentWriteId:null,currentInputSnapshot:null,currentOutputSnapshotRaw:null,currentOutputSnapshotResolved:null},f=sh(t,e,void 0);c.currentInputSnapshot=f;const p=c.update(f.val());if(p===void 0)c.unwatcher(),c.currentOutputSnapshotRaw=null,c.currentOutputSnapshotResolved=null,c.onComplete&&c.onComplete(null,!1,c.currentInputSnapshot);else{Ys("transaction failed: Data returned ",p,c.path),c.status=0;const g=sl(t.transactionQueueTree_,e),y=Hr(g)||[];y.push(c),th(g,y);let v;typeof p=="object"&&p!==null&&nn(p,".priority")?(v=Ar(p,".priority"),M(Vs(v),"Invalid priority returned by transaction. Priority must be a valid string, finite number, server value, or null.")):v=(rl(t.serverSyncTree_,e)||K.EMPTY_NODE).getPriority().val();const w=Js(t),N=Ae(p,v),D=Jd(N,f,w);c.currentOutputSnapshotRaw=N,c.currentOutputSnapshotResolved=D,c.currentWriteId=cl(t);const U=qd(t.serverSyncTree_,e,D,c.currentWriteId,c.applyLocally);Pt(t.eventQueue_,e,U),dl(t,t.transactionQueueTree_)}}function sh(t,e,r){return rl(t.serverSyncTree_,e,r)||K.EMPTY_NODE}function dl(t,e=t.transactionQueueTree_){if(e||hl(t,e),Hr(e)){const r=Ty(t,e);M(r.length>0,"Sending zero length transaction queue"),r.every(a=>a.status===0)&&C2(t,Qs(e),r)}else py(e)&&ol(e,r=>{dl(t,r)})}function C2(t,e,r){const s=r.map(g=>g.currentWriteId),a=sh(t,e,s);let u=a;const c=a.hash();for(let g=0;g<r.length;g++){const y=r[g];M(y.status===0,"tryToSendTransactionQueue_: items in queue should all be run."),y.status=1,y.retryCount++;const v=lt(e,y.path);u=u.updateChild(v,y.currentOutputSnapshotRaw)}const f=u.val(!0),p=e;t.server_.put(p.toString(),f,g=>{xi(t,"transaction put response",{path:p.toString(),status:g});let y=[];if(g==="ok"){const v=[];for(let w=0;w<r.length;w++)r[w].status=2,y=y.concat(Jn(t.serverSyncTree_,r[w].currentWriteId)),r[w].onComplete&&v.push(()=>r[w].onComplete(null,!0,r[w].currentOutputSnapshotResolved)),r[w].unwatcher();hl(t,sl(t.transactionQueueTree_,e)),dl(t,t.transactionQueueTree_),Pt(t.eventQueue_,e,y);for(let w=0;w<v.length;w++)Ri(v[w])}else{if(g==="datastale")for(let v=0;v<r.length;v++)r[v].status===3?r[v].status=4:r[v].status=0;else{rt("transaction at "+p.toString()+" failed: "+g);for(let v=0;v<r.length;v++)r[v].status=4,r[v].abortReason=g}Ti(t,e)}},c)}function Ti(t,e){const r=Sy(t,e),s=Qs(r),a=Ty(t,r);return S2(t,a,s),s}function S2(t,e,r){if(e.length===0)return;const s=[];let a=[];const c=e.filter(f=>f.status===0).map(f=>f.currentWriteId);for(let f=0;f<e.length;f++){const p=e[f],g=lt(r,p.path);let y=!1,v;if(M(g!==null,"rerunTransactionsUnderNode_: relativePath should not be null."),p.status===4)y=!0,v=p.abortReason,a=a.concat(Jn(t.serverSyncTree_,p.currentWriteId,!0));else if(p.status===0)if(p.retryCount>=c2)y=!0,v="maxretry",a=a.concat(Jn(t.serverSyncTree_,p.currentWriteId,!0));else{const w=sh(t,p.path,c);p.currentInputSnapshot=w;const N=e[f].update(w.val());if(N!==void 0){Ys("transaction failed: Data returned ",N,p.path);let D=Ae(N);typeof N=="object"&&N!=null&&nn(N,".priority")||(D=D.updatePriority(w.getPriority()));const z=p.currentWriteId,he=Js(t),ue=Jd(D,w,he);p.currentOutputSnapshotRaw=D,p.currentOutputSnapshotResolved=ue,p.currentWriteId=cl(t),c.splice(c.indexOf(z),1),a=a.concat(qd(t.serverSyncTree_,p.path,ue,p.currentWriteId,p.applyLocally)),a=a.concat(Jn(t.serverSyncTree_,z,!0))}else y=!0,v="nodata",a=a.concat(Jn(t.serverSyncTree_,p.currentWriteId,!0))}Pt(t.eventQueue_,r,a),a=[],y&&(e[f].status=2,(function(w){setTimeout(w,Math.floor(0))})(e[f].unwatcher),e[f].onComplete&&(v==="nodata"?s.push(()=>e[f].onComplete(null,!1,e[f].currentInputSnapshot)):s.push(()=>e[f].onComplete(new Error(v),!1,null))))}hl(t,t.transactionQueueTree_);for(let f=0;f<s.length;f++)Ri(s[f]);dl(t,t.transactionQueueTree_)}function Sy(t,e){let r,s=t.transactionQueueTree_;for(r=X(e);r!==null&&Hr(s)===void 0;)s=sl(s,r),e=_e(e),r=X(e);return s}function Ty(t,e){const r=[];return Iy(t,e,r),r.sort((s,a)=>s.order-a.order),r}function Iy(t,e,r){const s=Hr(e);if(s)for(let a=0;a<s.length;a++)r.push(s[a]);ol(e,a=>{Iy(t,a,r)})}function hl(t,e){const r=Hr(e);if(r){let s=0;for(let a=0;a<r.length;a++)r[a].status!==2&&(r[s]=r[a],s++);r.length=s,th(e,r.length>0?r:void 0)}ol(e,s=>{hl(t,s)})}function oh(t,e){const r=Qs(Sy(t,e)),s=sl(t.transactionQueueTree_,e);return t2(s,a=>{Oc(t,a)}),Oc(t,s),my(s,a=>{Oc(t,a)}),r}function Oc(t,e){const r=Hr(e);if(r){const s=[];let a=[],u=-1;for(let c=0;c<r.length;c++)r[c].status===3||(r[c].status===1?(M(u===c-1,"All SENT items should be at beginning of queue."),u=c,r[c].status=3,r[c].abortReason="set"):(M(r[c].status===0,"Unexpected transaction status in abort"),r[c].unwatcher(),a=a.concat(Jn(t.serverSyncTree_,r[c].currentWriteId,!0)),r[c].onComplete&&s.push(r[c].onComplete.bind(null,new Error("set"),!1,null))));u===-1?th(e,void 0):r.length=u+1,Pt(t.eventQueue_,Qs(e),a);for(let c=0;c<s.length;c++)Ri(s[c])}}/**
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
 */function T2(t){let e="";const r=t.split("/");for(let s=0;s<r.length;s++)if(r[s].length>0){let a=r[s];try{a=decodeURIComponent(a.replace(/\+/g," "))}catch{}e+="/"+a}return e}function I2(t){const e={};t.charAt(0)==="?"&&(t=t.substring(1));for(const r of t.split("&")){if(r.length===0)continue;const s=r.split("=");s.length===2?e[decodeURIComponent(s[0])]=decodeURIComponent(s[1]):rt(`Invalid query segment '${r}' in query '${t}'`)}return e}const dd=function(t,e){const r=N2(t),s=r.namespace;r.domain==="firebase.com"&&fn(r.host+" is no longer supported. Please use <YOUR FIREBASE>.firebaseio.com instead"),(!s||s==="undefined")&&r.domain!=="localhost"&&fn("Cannot parse Firebase url. Please use https://<YOUR FIREBASE>.firebaseio.com"),r.secure||Lk();const a=r.scheme==="ws"||r.scheme==="wss";return{repoInfo:new O_(r.host,r.secure,s,a,e,"",s!==r.subdomain),path:new de(r.pathString)}},N2=function(t){let e="",r="",s="",a="",u="",c=!0,f="https",p=443;if(typeof t=="string"){let g=t.indexOf("//");g>=0&&(f=t.substring(0,g-1),t=t.substring(g+2));let y=t.indexOf("/");y===-1&&(y=t.length);let v=t.indexOf("?");v===-1&&(v=t.length),e=t.substring(0,Math.min(y,v)),y<v&&(a=T2(t.substring(y,v)));const w=I2(t.substring(Math.min(t.length,v)));g=e.indexOf(":"),g>=0?(c=f==="https"||f==="wss",p=parseInt(e.substring(g+1),10)):g=e.length;const N=e.slice(0,g);if(N.toLowerCase()==="localhost")r="localhost";else if(N.split(".").length<=2)r=N;else{const D=e.indexOf(".");s=e.substring(0,D).toLowerCase(),r=e.substring(D+1),u=s}"ns"in w&&(u=w.ns)}return{host:e,port:p,domain:r,subdomain:s,secure:c,scheme:f,pathString:a,namespace:u}};/**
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
 */const Eg="-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz",R2=(function(){let t=0;const e=[];return function(r){const s=r===t;t=r;let a;const u=new Array(8);for(a=7;a>=0;a--)u[a]=Eg.charAt(r%64),r=Math.floor(r/64);M(r===0,"Cannot push at time == 0");let c=u.join("");if(s){for(a=11;a>=0&&e[a]===63;a--)e[a]=0;e[a]++}else for(a=0;a<12;a++)e[a]=Math.floor(Math.random()*64);for(a=0;a<12;a++)c+=Eg.charAt(e[a]);return M(c.length===20,"nextPushId: Length should be 20."),c}})();/**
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
 */class Ny{constructor(e,r,s,a){this.eventType=e,this.eventRegistration=r,this.snapshot=s,this.prevName=a}getPath(){const e=this.snapshot.ref;return this.eventType==="value"?e._path:e.parent._path}getEventType(){return this.eventType}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.getPath().toString()+":"+this.eventType+":"+je(this.snapshot.exportVal())}}class Ry{constructor(e,r,s){this.eventRegistration=e,this.error=r,this.path=s}getPath(){return this.path}getEventType(){return"cancel"}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.path.toString()+":cancel"}}/**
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
 */class ah{constructor(e,r){this.snapshotCallback=e,this.cancelCallback=r}onValue(e,r){this.snapshotCallback.call(null,e,r)}onCancel(e){return M(this.hasCancelCallback,"Raising a cancel event on a listener with no cancel callback"),this.cancelCallback.call(null,e)}get hasCancelCallback(){return!!this.cancelCallback}matches(e){return this.snapshotCallback===e.snapshotCallback||this.snapshotCallback.userCallback!==void 0&&this.snapshotCallback.userCallback===e.snapshotCallback.userCallback&&this.snapshotCallback.context===e.snapshotCallback.context}}/**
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
 */class Py{constructor(e,r){this._repo=e,this._path=r}cancel(){const e=new Nt;return _2(this._repo,this._path,e.wrapCallback(()=>{})),e.promise}remove(){Jt("OnDisconnect.remove",this._path);const e=new Nt;return kg(this._repo,this._path,null,e.wrapCallback(()=>{})),e.promise}set(e){Jt("OnDisconnect.set",this._path),pn("OnDisconnect.set",e,this._path,!1);const r=new Nt;return kg(this._repo,this._path,e,r.wrapCallback(()=>{})),r.promise}setWithPriority(e,r){Jt("OnDisconnect.setWithPriority",this._path),pn("OnDisconnect.setWithPriority",e,this._path,!1),nh("OnDisconnect.setWithPriority",r);const s=new Nt;return y2(this._repo,this._path,e,r,s.wrapCallback(()=>{})),s.promise}update(e){Jt("OnDisconnect.update",this._path),_y("OnDisconnect.update",e,this._path);const r=new Nt;return v2(this._repo,this._path,e,r.wrapCallback(()=>{})),r.promise}}/**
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
 */class wt{constructor(e,r,s,a){this._repo=e,this._path=r,this._queryParams=s,this._orderByCalled=a}get key(){return J(this._path)?null:Od(this._path)}get ref(){return new Bt(this._repo,this._path)}get _queryIdentifier(){const e=ag(this._queryParams),r=Rd(e);return r==="{}"?"default":r}get _queryObject(){return ag(this._queryParams)}isEqual(e){if(e=ge(e),!(e instanceof wt))return!1;const r=this._repo===e._repo,s=Md(this._path,e._path),a=this._queryIdentifier===e._queryIdentifier;return r&&s&&a}toJSON(){return this.toString()}toString(){return this._repo.toString()+vE(this._path)}}function fl(t,e){if(t._orderByCalled===!0)throw new Error(e+": You can't combine multiple orderBy calls.")}function lr(t){let e=null,r=null;if(t.hasStart()&&(e=t.getIndexStartValue()),t.hasEnd()&&(r=t.getIndexEndValue()),t.getIndex()===hn){const s="Query: When ordering by key, you may only pass one argument to startAt(), endAt(), or equalTo().",a="Query: When ordering by key, the argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() must be a string.";if(t.hasStart()){if(t.getIndexStartName()!==nr)throw new Error(s);if(typeof e!="string")throw new Error(a)}if(t.hasEnd()){if(t.getIndexEndName()!==Rn)throw new Error(s);if(typeof r!="string")throw new Error(a)}}else if(t.getIndex()===ke){if(e!=null&&!Vs(e)||r!=null&&!Vs(r))throw new Error("Query: When ordering by priority, the first argument passed to startAt(), startAfter() endAt(), endBefore(), or equalTo() must be a valid priority value (null, a number, or a string).")}else if(M(t.getIndex()instanceof Ld||t.getIndex()===Fd,"unknown index type."),e!=null&&typeof e=="object"||r!=null&&typeof r=="object")throw new Error("Query: First argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() cannot be an object.")}function pl(t){if(t.hasStart()&&t.hasEnd()&&t.hasLimit()&&!t.hasAnchoredLimit())throw new Error("Query: Can't combine startAt(), startAfter(), endAt(), endBefore(), and limit(). Use limitToFirst() or limitToLast() instead.")}class Bt extends wt{constructor(e,r){super(e,r,new Ja,!1)}get parent(){const e=V_(this._path);return e===null?null:new Bt(this._repo,e)}get root(){let e=this;for(;e.parent!==null;)e=e.parent;return e}}class ar{constructor(e,r,s){this._node=e,this.ref=r,this._index=s}get priority(){return this._node.getPriority().val()}get key(){return this.ref.key}get size(){return this._node.numChildren()}child(e){const r=new de(e),s=br(this.ref,e);return new ar(this._node.getChild(r),s,ke)}exists(){return!this._node.isEmpty()}exportVal(){return this._node.val(!0)}forEach(e){return this._node.isLeafNode()?!1:!!this._node.forEachChild(this._index,(s,a)=>e(new ar(a,br(this.ref,s),ke)))}hasChild(e){const r=new de(e);return!this._node.getChild(r).isEmpty()}hasChildren(){return this._node.isLeafNode()?!1:!this._node.isEmpty()}toJSON(){return this.exportVal()}val(){return this._node.val()}}function Ay(t,e){return t=ge(t),t._checkNotDeleted("ref"),e!==void 0?br(t._root,e):t._root}function P2(t,e){t=ge(t),t._checkNotDeleted("refFromURL");const r=dd(e,t._repo.repoInfo_.nodeAdmin);yy("refFromURL",r);const s=r.repoInfo;return!t._repo.repoInfo_.isCustomHost()&&s.host!==t._repo.repoInfo_.host&&fn("refFromURL: Host name does not match the current database: (found "+s.host+" but expected "+t._repo.repoInfo_.host+")"),Ay(t,r.path.toString())}function br(t,e){return t=ge(t),X(t._path)===null?a2("child","path",e,!1):ll("child","path",e,!1),new Bt(t._repo,Ie(t._path,e))}function A2(t){return t=ge(t),new Py(t._repo,t._path)}function x2(t,e){t=ge(t),Jt("push",t._path),pn("push",e,t._path,!0);const r=Ey(t._repo),s=R2(r),a=br(t,s),u=br(t,s);let c;return e!=null?c=lh(u,e).then(()=>u):c=Promise.resolve(u),a.then=c.then.bind(c),a.catch=c.then.bind(c,void 0),a}function O2(t){return Jt("remove",t._path),lh(t,null)}function lh(t,e){t=ge(t),Jt("set",t._path),pn("set",e,t._path,!1);const r=new Nt;return ih(t._repo,t._path,e,null,r.wrapCallback(()=>{})),r.promise}function M2(t,e){t=ge(t),Jt("setPriority",t._path),nh("setPriority",e);const r=new Nt;return ih(t._repo,Ie(t._path,".priority"),e,null,r.wrapCallback(()=>{})),r.promise}function b2(t,e,r){if(Jt("setWithPriority",t._path),pn("setWithPriority",e,t._path,!1),nh("setWithPriority",r),t.key===".length"||t.key===".keys")throw"setWithPriority failed: "+t.key+" is a read-only object.";const s=new Nt;return ih(t._repo,t._path,e,r,s.wrapCallback(()=>{})),s.promise}function D2(t,e){_y("update",e,t._path);const r=new Nt;return m2(t._repo,t._path,e,r.wrapCallback(()=>{})),r.promise}function L2(t){t=ge(t);const e=new ah(()=>{}),r=new Zs(e);return p2(t._repo,t,r).then(s=>new ar(s,new Bt(t._repo,t._path),t._queryParams.getIndex()))}class Zs{constructor(e){this.callbackContext=e}respondsTo(e){return e==="value"}createEvent(e,r){const s=r._queryParams.getIndex();return new Ny("value",this,new ar(e.snapshotNode,new Bt(r._repo,r._path),s))}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,null)}createCancelEvent(e,r){return this.callbackContext.hasCancelCallback?new Ry(this,e,r):null}matches(e){return e instanceof Zs?!e.callbackContext||!this.callbackContext?!0:e.callbackContext.matches(this.callbackContext):!1}hasAnyCallback(){return this.callbackContext!==null}}class ml{constructor(e,r){this.eventType=e,this.callbackContext=r}respondsTo(e){let r=e==="children_added"?"child_added":e;return r=r==="children_removed"?"child_removed":r,this.eventType===r}createCancelEvent(e,r){return this.callbackContext.hasCancelCallback?new Ry(this,e,r):null}createEvent(e,r){M(e.childName!=null,"Child events should have a childName.");const s=br(new Bt(r._repo,r._path),e.childName),a=r._queryParams.getIndex();return new Ny(e.type,this,new ar(e.snapshotNode,s,a),e.prevName)}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,e.prevName)}matches(e){return e instanceof ml?this.eventType===e.eventType&&(!this.callbackContext||!e.callbackContext||this.callbackContext.matches(e.callbackContext)):!1}hasAnyCallback(){return!!this.callbackContext}}function eo(t,e,r,s,a){let u;if(typeof s=="object"&&(u=void 0,a=s),typeof s=="function"&&(u=s),a&&a.onlyOnce){const p=r,g=(y,v)=>{cd(t._repo,t,f),p(y,v)};g.userCallback=r.userCallback,g.context=r.context,r=g}const c=new ah(r,u||void 0),f=e==="value"?new Zs(c):new ml(e,c);return w2(t._repo,t,f),()=>cd(t._repo,t,f)}function xy(t,e,r,s){return eo(t,"value",e,r,s)}function F2(t,e,r,s){return eo(t,"child_added",e,r,s)}function U2(t,e,r,s){return eo(t,"child_changed",e,r,s)}function z2(t,e,r,s){return eo(t,"child_moved",e,r,s)}function B2(t,e,r,s){return eo(t,"child_removed",e,r,s)}function V2(t,e,r){let s=null;const a=r?new ah(r):null;e==="value"?s=new Zs(a):e&&(s=new ml(e,a)),cd(t._repo,t,s)}class Vt{}class Oy extends Vt{constructor(e,r){super(),this._value=e,this._key=r,this.type="endAt"}_apply(e){pn("endAt",this._value,e._path,!0);const r=ed(e._queryParams,this._value,this._key);if(pl(r),lr(r),e._queryParams.hasEnd())throw new Error("endAt: Starting point was already set (by another call to endAt, endBefore or equalTo).");return new wt(e._repo,e._path,r,e._orderByCalled)}}function j2(t,e){return Xs("endAt","key",e),new Oy(t,e)}class H2 extends Vt{constructor(e,r){super(),this._value=e,this._key=r,this.type="endBefore"}_apply(e){pn("endBefore",this._value,e._path,!1);const r=$E(e._queryParams,this._value,this._key);if(pl(r),lr(r),e._queryParams.hasEnd())throw new Error("endBefore: Starting point was already set (by another call to endAt, endBefore or equalTo).");return new wt(e._repo,e._path,r,e._orderByCalled)}}function W2(t,e){return Xs("endBefore","key",e),new H2(t,e)}class My extends Vt{constructor(e,r){super(),this._value=e,this._key=r,this.type="startAt"}_apply(e){pn("startAt",this._value,e._path,!0);const r=Zc(e._queryParams,this._value,this._key);if(pl(r),lr(r),e._queryParams.hasStart())throw new Error("startAt: Starting point was already set (by another call to startAt, startBefore or equalTo).");return new wt(e._repo,e._path,r,e._orderByCalled)}}function $2(t=null,e){return Xs("startAt","key",e),new My(t,e)}class q2 extends Vt{constructor(e,r){super(),this._value=e,this._key=r,this.type="startAfter"}_apply(e){pn("startAfter",this._value,e._path,!1);const r=WE(e._queryParams,this._value,this._key);if(pl(r),lr(r),e._queryParams.hasStart())throw new Error("startAfter: Starting point was already set (by another call to startAt, startAfter, or equalTo).");return new wt(e._repo,e._path,r,e._orderByCalled)}}function K2(t,e){return Xs("startAfter","key",e),new q2(t,e)}class G2 extends Vt{constructor(e){super(),this._limit=e,this.type="limitToFirst"}_apply(e){if(e._queryParams.hasLimit())throw new Error("limitToFirst: Limit was already set (by another call to limitToFirst or limitToLast).");return new wt(e._repo,e._path,jE(e._queryParams,this._limit),e._orderByCalled)}}function Q2(t){if(typeof t!="number"||Math.floor(t)!==t||t<=0)throw new Error("limitToFirst: First argument must be a positive integer.");return new G2(t)}class Y2 extends Vt{constructor(e){super(),this._limit=e,this.type="limitToLast"}_apply(e){if(e._queryParams.hasLimit())throw new Error("limitToLast: Limit was already set (by another call to limitToFirst or limitToLast).");return new wt(e._repo,e._path,HE(e._queryParams,this._limit),e._orderByCalled)}}function X2(t){if(typeof t!="number"||Math.floor(t)!==t||t<=0)throw new Error("limitToLast: First argument must be a positive integer.");return new Y2(t)}class J2 extends Vt{constructor(e){super(),this._path=e,this.type="orderByChild"}_apply(e){fl(e,"orderByChild");const r=new de(this._path);if(J(r))throw new Error("orderByChild: cannot pass in empty path. Use orderByValue() instead.");const s=new Ld(r),a=Za(e._queryParams,s);return lr(a),new wt(e._repo,e._path,a,!0)}}function Z2(t){if(t==="$key")throw new Error('orderByChild: "$key" is invalid.  Use orderByKey() instead.');if(t==="$priority")throw new Error('orderByChild: "$priority" is invalid.  Use orderByPriority() instead.');if(t==="$value")throw new Error('orderByChild: "$value" is invalid.  Use orderByValue() instead.');return ll("orderByChild","path",t,!1),new J2(t)}class eS extends Vt{constructor(){super(...arguments),this.type="orderByKey"}_apply(e){fl(e,"orderByKey");const r=Za(e._queryParams,hn);return lr(r),new wt(e._repo,e._path,r,!0)}}function tS(){return new eS}class nS extends Vt{constructor(){super(...arguments),this.type="orderByPriority"}_apply(e){fl(e,"orderByPriority");const r=Za(e._queryParams,ke);return lr(r),new wt(e._repo,e._path,r,!0)}}function rS(){return new nS}class iS extends Vt{constructor(){super(...arguments),this.type="orderByValue"}_apply(e){fl(e,"orderByValue");const r=Za(e._queryParams,Fd);return lr(r),new wt(e._repo,e._path,r,!0)}}function sS(){return new iS}class oS extends Vt{constructor(e,r){super(),this._value=e,this._key=r,this.type="equalTo"}_apply(e){if(pn("equalTo",this._value,e._path,!1),e._queryParams.hasStart())throw new Error("equalTo: Starting point was already set (by another call to startAt/startAfter or equalTo).");if(e._queryParams.hasEnd())throw new Error("equalTo: Ending point was already set (by another call to endAt/endBefore or equalTo).");return new Oy(this._value,this._key)._apply(new My(this._value,this._key)._apply(e))}}function aS(t,e){return Xs("equalTo","key",e),new oS(t,e)}function lS(t,...e){let r=ge(t);for(const s of e)r=s._apply(r);return r}MC(Bt);UC(Bt);/**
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
 */const uS="FIREBASE_DATABASE_EMULATOR_HOST",hd={};let by=!1;function cS(t,e,r,s){const a=e.lastIndexOf(":"),u=e.substring(0,a),c=zr(u);t.repoInfo_=new O_(e,c,t.repoInfo_.namespace,t.repoInfo_.webSocketOnly,t.repoInfo_.nodeAdmin,t.repoInfo_.persistenceKey,t.repoInfo_.includeNamespaceInQueryParams,!0,r),s&&(t.authTokenProvider_=s)}function uh(t,e,r,s,a){let u=s||t.options.databaseURL;u===void 0&&(t.options.projectId||fn("Can't determine Firebase Database URL. Be sure to include  a Project ID when calling firebase.initializeApp()."),Qe("Using default host for project ",t.options.projectId),u=`${t.options.projectId}-default-rtdb.firebaseio.com`);let c=dd(u,a),f=c.repoInfo,p,g;typeof process<"u"&&Hm&&(g=Hm[uS]),g?(p=!0,u=`http://${g}?ns=${f.namespace}`,c=dd(u,a),f=c.repoInfo):p=!c.repoInfo.secure;const y=a&&p?new yi(yi.OWNER):new Kk(t.name,t.options,e);yy("Invalid Firebase Database URL",c),J(c.path)||fn("Database URL must point to the root of a Firebase Database (not including a child path).");const v=hS(f,t,y,new qk(t,r));return new Dy(v,t)}function dS(t,e){const r=hd[e];(!r||r[t.key]!==t)&&fn(`Database ${e}(${t.repoInfo_}) has already been deleted.`),Cy(t),delete r[t.key]}function hS(t,e,r,s){let a=hd[e.name];a||(a={},hd[e.name]=a);let u=a[t.toURLString()];return u&&fn("Database initialized multiple times. Please make sure the format of the database URL matches with each database() call."),u=new d2(t,by,r,s),a[t.toURLString()]=u,u}function fS(t){by=t}let Dy=class{constructor(e,r){this._repoInternal=e,this.app=r,this.type="database",this._instanceStarted=!1}get _repo(){return this._instanceStarted||(h2(this._repoInternal,this.app.options.appId,this.app.options.databaseAuthVariableOverride),this._instanceStarted=!0),this._repoInternal}get _root(){return this._rootInternal||(this._rootInternal=new Bt(this._repo,le())),this._rootInternal}_delete(){return this._rootInternal!==null&&(dS(this._repo,this.app.name),this._repoInternal=null,this._rootInternal=null),Promise.resolve()}_checkNotDeleted(e){this._rootInternal===null&&fn("Cannot call "+e+" on a deleted database.")}};function Ly(){ki.IS_TRANSPORT_INITIALIZED&&rt("Transport has already been initialized. Please call this function before calling ref or setting up a listener")}function pS(){Ly(),Xn.forceDisallow()}function mS(){Ly(),Ft.forceDisallow(),Xn.forceAllow()}function gS(t=Id(),e){const r=Ni(t,"database").getImmediate({identifier:e});if(!r._instanceStarted){const s=n_("database");s&&Fy(r,...s)}return r}function Fy(t,e,r,s={}){t=ge(t),t._checkNotDeleted("useEmulator");const a=`${e}:${r}`,u=t._repoInternal;if(t._instanceStarted){if(a===t._repoInternal.repoInfo_.host&&Ms(s,u.repoInfo_.emulatorOptions))return;fn("connectDatabaseEmulator() cannot initialize or alter the emulator configuration after the database instance has started.")}let c;if(u.repoInfo_.nodeAdmin)s.mockUserToken&&fn('mockUserToken is not supported by the Admin SDK. For client access with mock users, please use the "firebase" package instead of "firebase-admin".'),c=new yi(yi.OWNER);else if(s.mockUserToken){const f=typeof s.mockUserToken=="string"?s.mockUserToken:s_(s.mockUserToken,t.app.options.projectId);c=new yi(f)}zr(e)&&(i_(e),o_("Database",!0)),cS(u,a,s,c)}function _S(t){t=ge(t),t._checkNotDeleted("goOffline"),Cy(t._repo)}function yS(t){t=ge(t),t._checkNotDeleted("goOnline"),k2(t._repo)}function vS(t,e){w_(t,e)}/**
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
 */function wS(t){Nd(Ws),tn(new vt("database",(e,{instanceIdentifier:r})=>{const s=e.getProvider("app").getImmediate(),a=e.getProvider("auth-internal"),u=e.getProvider("app-check-internal");return uh(s,a,u,r)},"PUBLIC").setMultipleInstances(!0)),yt(Wm,$m,t),yt(Wm,$m,"esm2017")}/**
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
 */const kS={".sv":"timestamp"};function ES(){return kS}function CS(t){return{".sv":{increment:t}}}/**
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
 */class Uy{constructor(e,r){this.committed=e,this.snapshot=r}toJSON(){return{committed:this.committed,snapshot:this.snapshot.toJSON()}}}function SS(t,e,r){var s;if(t=ge(t),Jt("Reference.transaction",t._path),t.key===".length"||t.key===".keys")throw"Reference.transaction failed: "+t.key+" is a read-only object.";const a=(s=r==null?void 0:r.applyLocally)!==null&&s!==void 0?s:!0,u=new Nt,c=(p,g,y)=>{let v=null;p?u.reject(p):(v=new ar(y,new Bt(t._repo,t._path),ke),u.resolve(new Uy(g,v)))},f=xy(t,()=>{});return E2(t._repo,t._path,e,c,f,a),u.promise}zt.prototype.simpleListen=function(t,e){this.sendRequest("q",{p:t},e)};zt.prototype.echo=function(t,e){this.sendRequest("echo",{d:t},e)};const TS=function(t){const e=zt.prototype.put;return zt.prototype.put=function(r,s,a,u){u!==void 0&&(u=t()),e.call(this,r,s,a,u)},function(){zt.prototype.put=e}},IS=function(t){fS(t)};/**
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
 */function NS({app:t,url:e,version:r,customAuthImpl:s,customAppCheckImpl:a,nodeAdmin:u=!1}){Nd(r);const c=new d_("database-standalone"),f=new Hc("auth-internal",c);let p;return a&&(p=new Hc("app-check-internal",c),p.setComponent(new vt("app-check-internal",()=>a,"PRIVATE"))),f.setComponent(new vt("auth-internal",()=>s,"PRIVATE")),uh(t,f,p,e,u)}wS();const vR=Object.freeze(Object.defineProperty({__proto__:null,DataSnapshot:ar,Database:Dy,OnDisconnect:Py,QueryConstraint:Vt,TransactionResult:Uy,_QueryImpl:wt,_QueryParams:Ja,_ReferenceImpl:Bt,_TEST_ACCESS_forceRestClient:IS,_TEST_ACCESS_hijackHash:TS,_initStandalone:NS,_repoManagerDatabaseFromApp:uh,_setSDKVersion:Nd,_validatePathString:ll,_validateWritablePath:Jt,child:br,connectDatabaseEmulator:Fy,enableLogging:vS,endAt:j2,endBefore:W2,equalTo:aS,forceLongPolling:mS,forceWebSockets:pS,get:L2,getDatabase:gS,goOffline:_S,goOnline:yS,increment:CS,limitToFirst:Q2,limitToLast:X2,off:V2,onChildAdded:F2,onChildChanged:U2,onChildMoved:z2,onChildRemoved:B2,onDisconnect:A2,onValue:xy,orderByChild:Z2,orderByKey:tS,orderByPriority:rS,orderByValue:sS,push:x2,query:lS,ref:Ay,refFromURL:P2,remove:O2,runTransaction:SS,serverTimestamp:ES,set:lh,setPriority:M2,setWithPriority:b2,startAfter:K2,startAt:$2,update:D2},Symbol.toStringTag,{value:"Module"}));/**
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
 */const zy="firebasestorage.googleapis.com",By="storageBucket",RS=120*1e3,PS=600*1e3;/**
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
 */class be extends Pn{constructor(e,r,s=0){super(Mc(e),`Firebase Storage: ${r} (${Mc(e)})`),this.status_=s,this.customData={serverResponse:null},this._baseMessage=this.message,Object.setPrototypeOf(this,be.prototype)}get status(){return this.status_}set status(e){this.status_=e}_codeEquals(e){return Mc(e)===this.code}get serverResponse(){return this.customData.serverResponse}set serverResponse(e){this.customData.serverResponse=e,this.customData.serverResponse?this.message=`${this._baseMessage}
${this.customData.serverResponse}`:this.message=this._baseMessage}}var Me;(function(t){t.UNKNOWN="unknown",t.OBJECT_NOT_FOUND="object-not-found",t.BUCKET_NOT_FOUND="bucket-not-found",t.PROJECT_NOT_FOUND="project-not-found",t.QUOTA_EXCEEDED="quota-exceeded",t.UNAUTHENTICATED="unauthenticated",t.UNAUTHORIZED="unauthorized",t.UNAUTHORIZED_APP="unauthorized-app",t.RETRY_LIMIT_EXCEEDED="retry-limit-exceeded",t.INVALID_CHECKSUM="invalid-checksum",t.CANCELED="canceled",t.INVALID_EVENT_NAME="invalid-event-name",t.INVALID_URL="invalid-url",t.INVALID_DEFAULT_BUCKET="invalid-default-bucket",t.NO_DEFAULT_BUCKET="no-default-bucket",t.CANNOT_SLICE_BLOB="cannot-slice-blob",t.SERVER_FILE_WRONG_SIZE="server-file-wrong-size",t.NO_DOWNLOAD_URL="no-download-url",t.INVALID_ARGUMENT="invalid-argument",t.INVALID_ARGUMENT_COUNT="invalid-argument-count",t.APP_DELETED="app-deleted",t.INVALID_ROOT_OPERATION="invalid-root-operation",t.INVALID_FORMAT="invalid-format",t.INTERNAL_ERROR="internal-error",t.UNSUPPORTED_ENVIRONMENT="unsupported-environment"})(Me||(Me={}));function Mc(t){return"storage/"+t}function ch(){const t="An unknown error occurred, please check the error payload for server response.";return new be(Me.UNKNOWN,t)}function AS(t){return new be(Me.OBJECT_NOT_FOUND,"Object '"+t+"' does not exist.")}function xS(t){return new be(Me.QUOTA_EXCEEDED,"Quota for bucket '"+t+"' exceeded, please view quota on https://firebase.google.com/pricing/.")}function OS(){const t="User is not authenticated, please authenticate using Firebase Authentication and try again.";return new be(Me.UNAUTHENTICATED,t)}function MS(){return new be(Me.UNAUTHORIZED_APP,"This app does not have permission to access Firebase Storage on this project.")}function bS(t){return new be(Me.UNAUTHORIZED,"User does not have permission to access '"+t+"'.")}function DS(){return new be(Me.RETRY_LIMIT_EXCEEDED,"Max retry time for operation exceeded, please try again.")}function LS(){return new be(Me.CANCELED,"User canceled the upload/download.")}function FS(t){return new be(Me.INVALID_URL,"Invalid URL '"+t+"'.")}function US(t){return new be(Me.INVALID_DEFAULT_BUCKET,"Invalid default bucket '"+t+"'.")}function zS(){return new be(Me.NO_DEFAULT_BUCKET,"No default bucket found. Did you set the '"+By+"' property when initializing the app?")}function BS(){return new be(Me.CANNOT_SLICE_BLOB,"Cannot slice blob for upload. Please retry the upload.")}function VS(){return new be(Me.NO_DOWNLOAD_URL,"The given file does not have any download URLs.")}function jS(t){return new be(Me.UNSUPPORTED_ENVIRONMENT,`${t} is missing. Make sure to install the required polyfills. See https://firebase.google.com/docs/web/environments-js-sdk#polyfills for more information.`)}function fd(t){return new be(Me.INVALID_ARGUMENT,t)}function Vy(){return new be(Me.APP_DELETED,"The Firebase app was deleted.")}function HS(t){return new be(Me.INVALID_ROOT_OPERATION,"The operation '"+t+"' cannot be performed on a root reference, create a non-root reference using child, such as .child('file.png').")}function Rs(t,e){return new be(Me.INVALID_FORMAT,"String does not match format '"+t+"': "+e)}function Es(t){throw new be(Me.INTERNAL_ERROR,"Internal error: "+t)}/**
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
 */class ut{constructor(e,r){this.bucket=e,this.path_=r}get path(){return this.path_}get isRoot(){return this.path.length===0}fullServerUrl(){const e=encodeURIComponent;return"/b/"+e(this.bucket)+"/o/"+e(this.path)}bucketOnlyServerUrl(){return"/b/"+encodeURIComponent(this.bucket)+"/o"}static makeFromBucketSpec(e,r){let s;try{s=ut.makeFromUrl(e,r)}catch{return new ut(e,"")}if(s.path==="")return s;throw US(e)}static makeFromUrl(e,r){let s=null;const a="([A-Za-z0-9.\\-_]+)";function u(Z){Z.path.charAt(Z.path.length-1)==="/"&&(Z.path_=Z.path_.slice(0,-1))}const c="(/(.*))?$",f=new RegExp("^gs://"+a+c,"i"),p={bucket:1,path:3};function g(Z){Z.path_=decodeURIComponent(Z.path)}const y="v[A-Za-z0-9_]+",v=r.replace(/[.]/g,"\\."),w="(/([^?#]*).*)?$",N=new RegExp(`^https?://${v}/${y}/b/${a}/o${w}`,"i"),D={bucket:1,path:3},U=r===zy?"(?:storage.googleapis.com|storage.cloud.google.com)":r,z="([^?#]*)",he=new RegExp(`^https?://${U}/${a}/${z}`,"i"),re=[{regex:f,indices:p,postModify:u},{regex:N,indices:D,postModify:g},{regex:he,indices:{bucket:1,path:2},postModify:g}];for(let Z=0;Z<re.length;Z++){const Ue=re[Z],Ne=Ue.regex.exec(e);if(Ne){const ze=Ne[Ue.indices.bucket];let He=Ne[Ue.indices.path];He||(He=""),s=new ut(ze,He),Ue.postModify(s);break}}if(s==null)throw FS(e);return s}}class WS{constructor(e){this.promise_=Promise.reject(e)}getPromise(){return this.promise_}cancel(e=!1){}}/**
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
 */function $S(t,e,r){let s=1,a=null,u=null,c=!1,f=0;function p(){return f===2}let g=!1;function y(...z){g||(g=!0,e.apply(null,z))}function v(z){a=setTimeout(()=>{a=null,t(N,p())},z)}function w(){u&&clearTimeout(u)}function N(z,...he){if(g){w();return}if(z){w(),y.call(null,z,...he);return}if(p()||c){w(),y.call(null,z,...he);return}s<64&&(s*=2);let re;f===1?(f=2,re=0):re=(s+Math.random())*1e3,v(re)}let D=!1;function U(z){D||(D=!0,w(),!g&&(a!==null?(z||(f=2),clearTimeout(a),v(0)):z||(f=1)))}return v(0),u=setTimeout(()=>{c=!0,U(!0)},r),U}function qS(t){t(!1)}/**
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
 */function KS(t){return t!==void 0}function GS(t){return typeof t=="object"&&!Array.isArray(t)}function dh(t){return typeof t=="string"||t instanceof String}function Cg(t){return hh()&&t instanceof Blob}function hh(){return typeof Blob<"u"}function pd(t,e,r,s){if(s<e)throw fd(`Invalid value for '${t}'. Expected ${e} or greater.`);if(s>r)throw fd(`Invalid value for '${t}'. Expected ${r} or less.`)}/**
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
 */function to(t,e,r){let s=e;return r==null&&(s=`https://${e}`),`${r}://${s}/v0${t}`}function jy(t){const e=encodeURIComponent;let r="?";for(const s in t)if(t.hasOwnProperty(s)){const a=e(s)+"="+e(t[s]);r=r+a+"&"}return r=r.slice(0,-1),r}var Pr;(function(t){t[t.NO_ERROR=0]="NO_ERROR",t[t.NETWORK_ERROR=1]="NETWORK_ERROR",t[t.ABORT=2]="ABORT"})(Pr||(Pr={}));/**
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
 */function QS(t,e){const r=t>=500&&t<600,a=[408,429].indexOf(t)!==-1,u=e.indexOf(t)!==-1;return r||a||u}/**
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
 */class YS{constructor(e,r,s,a,u,c,f,p,g,y,v,w=!0,N=!1){this.url_=e,this.method_=r,this.headers_=s,this.body_=a,this.successCodes_=u,this.additionalRetryCodes_=c,this.callback_=f,this.errorCallback_=p,this.timeout_=g,this.progressCallback_=y,this.connectionFactory_=v,this.retry=w,this.isUsingEmulator=N,this.pendingConnection_=null,this.backoffId_=null,this.canceled_=!1,this.appDelete_=!1,this.promise_=new Promise((D,U)=>{this.resolve_=D,this.reject_=U,this.start_()})}start_(){const e=(s,a)=>{if(a){s(!1,new va(!1,null,!0));return}const u=this.connectionFactory_();this.pendingConnection_=u;const c=f=>{const p=f.loaded,g=f.lengthComputable?f.total:-1;this.progressCallback_!==null&&this.progressCallback_(p,g)};this.progressCallback_!==null&&u.addUploadProgressListener(c),u.send(this.url_,this.method_,this.isUsingEmulator,this.body_,this.headers_).then(()=>{this.progressCallback_!==null&&u.removeUploadProgressListener(c),this.pendingConnection_=null;const f=u.getErrorCode()===Pr.NO_ERROR,p=u.getStatus();if(!f||QS(p,this.additionalRetryCodes_)&&this.retry){const y=u.getErrorCode()===Pr.ABORT;s(!1,new va(!1,null,y));return}const g=this.successCodes_.indexOf(p)!==-1;s(!0,new va(g,u))})},r=(s,a)=>{const u=this.resolve_,c=this.reject_,f=a.connection;if(a.wasSuccessCode)try{const p=this.callback_(f,f.getResponse());KS(p)?u(p):u()}catch(p){c(p)}else if(f!==null){const p=ch();p.serverResponse=f.getErrorText(),this.errorCallback_?c(this.errorCallback_(f,p)):c(p)}else if(a.canceled){const p=this.appDelete_?Vy():LS();c(p)}else{const p=DS();c(p)}};this.canceled_?r(!1,new va(!1,null,!0)):this.backoffId_=$S(e,r,this.timeout_)}getPromise(){return this.promise_}cancel(e){this.canceled_=!0,this.appDelete_=e||!1,this.backoffId_!==null&&qS(this.backoffId_),this.pendingConnection_!==null&&this.pendingConnection_.abort()}}class va{constructor(e,r,s){this.wasSuccessCode=e,this.connection=r,this.canceled=!!s}}function XS(t,e){e!==null&&e.length>0&&(t.Authorization="Firebase "+e)}function JS(t,e){t["X-Firebase-Storage-Version"]="webjs/"+(e??"AppManager")}function ZS(t,e){e&&(t["X-Firebase-GMPID"]=e)}function eT(t,e){e!==null&&(t["X-Firebase-AppCheck"]=e)}function tT(t,e,r,s,a,u,c=!0,f=!1){const p=jy(t.urlParams),g=t.url+p,y=Object.assign({},t.headers);return ZS(y,e),XS(y,r),JS(y,u),eT(y,s),new YS(g,t.method,y,t.body,t.successCodes,t.additionalRetryCodes,t.handler,t.errorHandler,t.timeout,t.progressCallback,a,c,f)}/**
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
 */function nT(){return typeof BlobBuilder<"u"?BlobBuilder:typeof WebKitBlobBuilder<"u"?WebKitBlobBuilder:void 0}function rT(...t){const e=nT();if(e!==void 0){const r=new e;for(let s=0;s<t.length;s++)r.append(t[s]);return r.getBlob()}else{if(hh())return new Blob(t);throw new be(Me.UNSUPPORTED_ENVIRONMENT,"This browser doesn't seem to support creating Blobs")}}function iT(t,e,r){return t.webkitSlice?t.webkitSlice(e,r):t.mozSlice?t.mozSlice(e,r):t.slice?t.slice(e,r):null}/**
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
 */function sT(t){if(typeof atob>"u")throw jS("base-64");return atob(t)}/**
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
 */const dn={RAW:"raw",BASE64:"base64",BASE64URL:"base64url",DATA_URL:"data_url"};class bc{constructor(e,r){this.data=e,this.contentType=r||null}}function oT(t,e){switch(t){case dn.RAW:return new bc(Hy(e));case dn.BASE64:case dn.BASE64URL:return new bc(Wy(t,e));case dn.DATA_URL:return new bc(lT(e),uT(e))}throw ch()}function Hy(t){const e=[];for(let r=0;r<t.length;r++){let s=t.charCodeAt(r);if(s<=127)e.push(s);else if(s<=2047)e.push(192|s>>6,128|s&63);else if((s&64512)===55296)if(!(r<t.length-1&&(t.charCodeAt(r+1)&64512)===56320))e.push(239,191,189);else{const u=s,c=t.charCodeAt(++r);s=65536|(u&1023)<<10|c&1023,e.push(240|s>>18,128|s>>12&63,128|s>>6&63,128|s&63)}else(s&64512)===56320?e.push(239,191,189):e.push(224|s>>12,128|s>>6&63,128|s&63)}return new Uint8Array(e)}function aT(t){let e;try{e=decodeURIComponent(t)}catch{throw Rs(dn.DATA_URL,"Malformed data URL.")}return Hy(e)}function Wy(t,e){switch(t){case dn.BASE64:{const a=e.indexOf("-")!==-1,u=e.indexOf("_")!==-1;if(a||u)throw Rs(t,"Invalid character '"+(a?"-":"_")+"' found: is it base64url encoded?");break}case dn.BASE64URL:{const a=e.indexOf("+")!==-1,u=e.indexOf("/")!==-1;if(a||u)throw Rs(t,"Invalid character '"+(a?"+":"/")+"' found: is it base64 encoded?");e=e.replace(/-/g,"+").replace(/_/g,"/");break}}let r;try{r=sT(e)}catch(a){throw a.message.includes("polyfill")?a:Rs(t,"Invalid character found")}const s=new Uint8Array(r.length);for(let a=0;a<r.length;a++)s[a]=r.charCodeAt(a);return s}class $y{constructor(e){this.base64=!1,this.contentType=null;const r=e.match(/^data:([^,]+)?,/);if(r===null)throw Rs(dn.DATA_URL,"Must be formatted 'data:[<mediatype>][;base64],<data>");const s=r[1]||null;s!=null&&(this.base64=cT(s,";base64"),this.contentType=this.base64?s.substring(0,s.length-7):s),this.rest=e.substring(e.indexOf(",")+1)}}function lT(t){const e=new $y(t);return e.base64?Wy(dn.BASE64,e.rest):aT(e.rest)}function uT(t){return new $y(t).contentType}function cT(t,e){return t.length>=e.length?t.substring(t.length-e.length)===e:!1}/**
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
 */class Yn{constructor(e,r){let s=0,a="";Cg(e)?(this.data_=e,s=e.size,a=e.type):e instanceof ArrayBuffer?(r?this.data_=new Uint8Array(e):(this.data_=new Uint8Array(e.byteLength),this.data_.set(new Uint8Array(e))),s=this.data_.length):e instanceof Uint8Array&&(r?this.data_=e:(this.data_=new Uint8Array(e.length),this.data_.set(e)),s=e.length),this.size_=s,this.type_=a}size(){return this.size_}type(){return this.type_}slice(e,r){if(Cg(this.data_)){const s=this.data_,a=iT(s,e,r);return a===null?null:new Yn(a)}else{const s=new Uint8Array(this.data_.buffer,e,r-e);return new Yn(s,!0)}}static getBlob(...e){if(hh()){const r=e.map(s=>s instanceof Yn?s.data_:s);return new Yn(rT.apply(null,r))}else{const r=e.map(c=>dh(c)?oT(dn.RAW,c).data:c.data_);let s=0;r.forEach(c=>{s+=c.byteLength});const a=new Uint8Array(s);let u=0;return r.forEach(c=>{for(let f=0;f<c.length;f++)a[u++]=c[f]}),new Yn(a,!0)}}uploadData(){return this.data_}}/**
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
 */function fh(t){let e;try{e=JSON.parse(t)}catch{return null}return GS(e)?e:null}/**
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
 */function dT(t){if(t.length===0)return null;const e=t.lastIndexOf("/");return e===-1?"":t.slice(0,e)}function hT(t,e){const r=e.split("/").filter(s=>s.length>0).join("/");return t.length===0?r:t+"/"+r}function qy(t){const e=t.lastIndexOf("/",t.length-2);return e===-1?t:t.slice(e+1)}/**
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
 */function fT(t,e){return e}class at{constructor(e,r,s,a){this.server=e,this.local=r||e,this.writable=!!s,this.xform=a||fT}}let wa=null;function pT(t){return!dh(t)||t.length<2?t:qy(t)}function Ky(){if(wa)return wa;const t=[];t.push(new at("bucket")),t.push(new at("generation")),t.push(new at("metageneration")),t.push(new at("name","fullPath",!0));function e(u,c){return pT(c)}const r=new at("name");r.xform=e,t.push(r);function s(u,c){return c!==void 0?Number(c):c}const a=new at("size");return a.xform=s,t.push(a),t.push(new at("timeCreated")),t.push(new at("updated")),t.push(new at("md5Hash",null,!0)),t.push(new at("cacheControl",null,!0)),t.push(new at("contentDisposition",null,!0)),t.push(new at("contentEncoding",null,!0)),t.push(new at("contentLanguage",null,!0)),t.push(new at("contentType",null,!0)),t.push(new at("metadata","customMetadata",!0)),wa=t,wa}function mT(t,e){function r(){const s=t.bucket,a=t.fullPath,u=new ut(s,a);return e._makeStorageReference(u)}Object.defineProperty(t,"ref",{get:r})}function gT(t,e,r){const s={};s.type="file";const a=r.length;for(let u=0;u<a;u++){const c=r[u];s[c.local]=c.xform(s,e[c.server])}return mT(s,t),s}function Gy(t,e,r){const s=fh(e);return s===null?null:gT(t,s,r)}function _T(t,e,r,s){const a=fh(e);if(a===null||!dh(a.downloadTokens))return null;const u=a.downloadTokens;if(u.length===0)return null;const c=encodeURIComponent;return u.split(",").map(g=>{const y=t.bucket,v=t.fullPath,w="/b/"+c(y)+"/o/"+c(v),N=to(w,r,s),D=jy({alt:"media",token:g});return N+D})[0]}function yT(t,e){const r={},s=e.length;for(let a=0;a<s;a++){const u=e[a];u.writable&&(r[u.server]=t[u.local])}return JSON.stringify(r)}/**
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
 */const Sg="prefixes",Tg="items";function vT(t,e,r){const s={prefixes:[],items:[],nextPageToken:r.nextPageToken};if(r[Sg])for(const a of r[Sg]){const u=a.replace(/\/$/,""),c=t._makeStorageReference(new ut(e,u));s.prefixes.push(c)}if(r[Tg])for(const a of r[Tg]){const u=t._makeStorageReference(new ut(e,a.name));s.items.push(u)}return s}function wT(t,e,r){const s=fh(r);return s===null?null:vT(t,e,s)}class gl{constructor(e,r,s,a){this.url=e,this.method=r,this.handler=s,this.timeout=a,this.urlParams={},this.headers={},this.body=null,this.errorHandler=null,this.progressCallback=null,this.successCodes=[200],this.additionalRetryCodes=[]}}/**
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
 */function ph(t){if(!t)throw ch()}function kT(t,e){function r(s,a){const u=Gy(t,a,e);return ph(u!==null),u}return r}function ET(t,e){function r(s,a){const u=wT(t,e,a);return ph(u!==null),u}return r}function CT(t,e){function r(s,a){const u=Gy(t,a,e);return ph(u!==null),_T(u,a,t.host,t._protocol)}return r}function mh(t){function e(r,s){let a;return r.getStatus()===401?r.getErrorText().includes("Firebase App Check token is invalid")?a=MS():a=OS():r.getStatus()===402?a=xS(t.bucket):r.getStatus()===403?a=bS(t.path):a=s,a.status=r.getStatus(),a.serverResponse=s.serverResponse,a}return e}function Qy(t){const e=mh(t);function r(s,a){let u=e(s,a);return s.getStatus()===404&&(u=AS(t.path)),u.serverResponse=a.serverResponse,u}return r}function ST(t,e,r,s,a){const u={};e.isRoot?u.prefix="":u.prefix=e.path+"/",r.length>0&&(u.delimiter=r),s&&(u.pageToken=s),a&&(u.maxResults=a);const c=e.bucketOnlyServerUrl(),f=to(c,t.host,t._protocol),p="GET",g=t.maxOperationRetryTime,y=new gl(f,p,ET(t,e.bucket),g);return y.urlParams=u,y.errorHandler=mh(e),y}function TT(t,e,r){const s=e.fullServerUrl(),a=to(s,t.host,t._protocol),u="GET",c=t.maxOperationRetryTime,f=new gl(a,u,CT(t,r),c);return f.errorHandler=Qy(e),f}function IT(t,e){const r=e.fullServerUrl(),s=to(r,t.host,t._protocol),a="DELETE",u=t.maxOperationRetryTime;function c(p,g){}const f=new gl(s,a,c,u);return f.successCodes=[200,204],f.errorHandler=Qy(e),f}function NT(t,e){return t&&t.contentType||e&&e.type()||"application/octet-stream"}function RT(t,e,r){const s=Object.assign({},r);return s.fullPath=t.path,s.size=e.size(),s.contentType||(s.contentType=NT(null,e)),s}function PT(t,e,r,s,a){const u=e.bucketOnlyServerUrl(),c={"X-Goog-Upload-Protocol":"multipart"};function f(){let re="";for(let Z=0;Z<2;Z++)re=re+Math.random().toString().slice(2);return re}const p=f();c["Content-Type"]="multipart/related; boundary="+p;const g=RT(e,s,a),y=yT(g,r),v="--"+p+`\r
Content-Type: application/json; charset=utf-8\r
\r
`+y+`\r
--`+p+`\r
Content-Type: `+g.contentType+`\r
\r
`,w=`\r
--`+p+"--",N=Yn.getBlob(v,s,w);if(N===null)throw BS();const D={name:g.fullPath},U=to(u,t.host,t._protocol),z="POST",he=t.maxUploadRetryTime,ue=new gl(U,z,kT(t,r),he);return ue.urlParams=D,ue.headers=c,ue.body=N.uploadData(),ue.errorHandler=mh(e),ue}class AT{constructor(){this.sent_=!1,this.xhr_=new XMLHttpRequest,this.initXhr(),this.errorCode_=Pr.NO_ERROR,this.sendPromise_=new Promise(e=>{this.xhr_.addEventListener("abort",()=>{this.errorCode_=Pr.ABORT,e()}),this.xhr_.addEventListener("error",()=>{this.errorCode_=Pr.NETWORK_ERROR,e()}),this.xhr_.addEventListener("load",()=>{e()})})}send(e,r,s,a,u){if(this.sent_)throw Es("cannot .send() more than once");if(zr(e)&&s&&(this.xhr_.withCredentials=!0),this.sent_=!0,this.xhr_.open(r,e,!0),u!==void 0)for(const c in u)u.hasOwnProperty(c)&&this.xhr_.setRequestHeader(c,u[c].toString());return a!==void 0?this.xhr_.send(a):this.xhr_.send(),this.sendPromise_}getErrorCode(){if(!this.sent_)throw Es("cannot .getErrorCode() before sending");return this.errorCode_}getStatus(){if(!this.sent_)throw Es("cannot .getStatus() before sending");try{return this.xhr_.status}catch{return-1}}getResponse(){if(!this.sent_)throw Es("cannot .getResponse() before sending");return this.xhr_.response}getErrorText(){if(!this.sent_)throw Es("cannot .getErrorText() before sending");return this.xhr_.statusText}abort(){this.xhr_.abort()}getResponseHeader(e){return this.xhr_.getResponseHeader(e)}addUploadProgressListener(e){this.xhr_.upload!=null&&this.xhr_.upload.addEventListener("progress",e)}removeUploadProgressListener(e){this.xhr_.upload!=null&&this.xhr_.upload.removeEventListener("progress",e)}}class xT extends AT{initXhr(){this.xhr_.responseType="text"}}function _l(){return new xT}/**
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
 */class Dr{constructor(e,r){this._service=e,r instanceof ut?this._location=r:this._location=ut.makeFromUrl(r,e.host)}toString(){return"gs://"+this._location.bucket+"/"+this._location.path}_newRef(e,r){return new Dr(e,r)}get root(){const e=new ut(this._location.bucket,"");return this._newRef(this._service,e)}get bucket(){return this._location.bucket}get fullPath(){return this._location.path}get name(){return qy(this._location.path)}get storage(){return this._service}get parent(){const e=dT(this._location.path);if(e===null)return null;const r=new ut(this._location.bucket,e);return new Dr(this._service,r)}_throwIfRoot(e){if(this._location.path==="")throw HS(e)}}function OT(t,e,r){t._throwIfRoot("uploadBytes");const s=PT(t.storage,t._location,Ky(),new Yn(e,!0),r);return t.storage.makeRequestWithTokens(s,_l).then(a=>({metadata:a,ref:t}))}function MT(t){const e={prefixes:[],items:[]};return Yy(t,e).then(()=>e)}async function Yy(t,e,r){const a=await bT(t,{pageToken:r});e.prefixes.push(...a.prefixes),e.items.push(...a.items),a.nextPageToken!=null&&await Yy(t,e,a.nextPageToken)}function bT(t,e){e!=null&&typeof e.maxResults=="number"&&pd("options.maxResults",1,1e3,e.maxResults);const r=e||{},s=ST(t.storage,t._location,"/",r.pageToken,r.maxResults);return t.storage.makeRequestWithTokens(s,_l)}function DT(t){t._throwIfRoot("getDownloadURL");const e=TT(t.storage,t._location,Ky());return t.storage.makeRequestWithTokens(e,_l).then(r=>{if(r===null)throw VS();return r})}function LT(t){t._throwIfRoot("deleteObject");const e=IT(t.storage,t._location);return t.storage.makeRequestWithTokens(e,_l)}function FT(t,e){const r=hT(t._location.path,e),s=new ut(t._location.bucket,r);return new Dr(t.storage,s)}/**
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
 */function UT(t){return/^[A-Za-z]+:\/\//.test(t)}function zT(t,e){return new Dr(t,e)}function Xy(t,e){if(t instanceof gh){const r=t;if(r._bucket==null)throw zS();const s=new Dr(r,r._bucket);return e!=null?Xy(s,e):s}else return e!==void 0?FT(t,e):t}function BT(t,e){if(e&&UT(e)){if(t instanceof gh)return zT(t,e);throw fd("To use ref(service, url), the first argument must be a Storage instance.")}else return Xy(t,e)}function Ig(t,e){const r=e==null?void 0:e[By];return r==null?null:ut.makeFromBucketSpec(r,t)}function VT(t,e,r,s={}){t.host=`${e}:${r}`;const a=zr(e);a&&(i_(`https://${t.host}/b`),o_("Storage",!0)),t._isUsingEmulator=!0,t._protocol=a?"https":"http";const{mockUserToken:u}=s;u&&(t._overrideAuthToken=typeof u=="string"?u:s_(u,t.app.options.projectId))}class gh{constructor(e,r,s,a,u,c=!1){this.app=e,this._authProvider=r,this._appCheckProvider=s,this._url=a,this._firebaseVersion=u,this._isUsingEmulator=c,this._bucket=null,this._host=zy,this._protocol="https",this._appId=null,this._deleted=!1,this._maxOperationRetryTime=RS,this._maxUploadRetryTime=PS,this._requests=new Set,a!=null?this._bucket=ut.makeFromBucketSpec(a,this._host):this._bucket=Ig(this._host,this.app.options)}get host(){return this._host}set host(e){this._host=e,this._url!=null?this._bucket=ut.makeFromBucketSpec(this._url,e):this._bucket=Ig(e,this.app.options)}get maxUploadRetryTime(){return this._maxUploadRetryTime}set maxUploadRetryTime(e){pd("time",0,Number.POSITIVE_INFINITY,e),this._maxUploadRetryTime=e}get maxOperationRetryTime(){return this._maxOperationRetryTime}set maxOperationRetryTime(e){pd("time",0,Number.POSITIVE_INFINITY,e),this._maxOperationRetryTime=e}async _getAuthToken(){if(this._overrideAuthToken)return this._overrideAuthToken;const e=this._authProvider.getImmediate({optional:!0});if(e){const r=await e.getToken();if(r!==null)return r.accessToken}return null}async _getAppCheckToken(){if(Sn(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=this._appCheckProvider.getImmediate({optional:!0});return e?(await e.getToken()).token:null}_delete(){return this._deleted||(this._deleted=!0,this._requests.forEach(e=>e.cancel()),this._requests.clear()),Promise.resolve()}_makeStorageReference(e){return new Dr(this,e)}_makeRequest(e,r,s,a,u=!0){if(this._deleted)return new WS(Vy());{const c=tT(e,this._appId,s,a,r,this._firebaseVersion,u,this._isUsingEmulator);return this._requests.add(c),c.getPromise().then(()=>this._requests.delete(c),()=>this._requests.delete(c)),c}}async makeRequestWithTokens(e,r){const[s,a]=await Promise.all([this._getAuthToken(),this._getAppCheckToken()]);return this._makeRequest(e,r,s,a).getPromise()}}const Ng="@firebase/storage",Rg="0.13.14";/**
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
 */const Jy="storage";function wR(t,e,r){return t=ge(t),OT(t,e,r)}function kR(t){return t=ge(t),MT(t)}function ER(t){return t=ge(t),DT(t)}function CR(t){return t=ge(t),LT(t)}function SR(t,e){return t=ge(t),BT(t,e)}function TR(t=Id(),e){t=ge(t);const s=Ni(t,Jy).getImmediate({identifier:e}),a=n_("storage");return a&&jT(s,...a),s}function jT(t,e,r,s={}){VT(t,e,r,s)}function HT(t,{instanceIdentifier:e}){const r=t.getProvider("app").getImmediate(),s=t.getProvider("auth-internal"),a=t.getProvider("app-check-internal");return new gh(r,s,a,e,Ws)}function WT(){tn(new vt(Jy,HT,"PUBLIC").setMultipleInstances(!0)),yt(Ng,Rg,""),yt(Ng,Rg,"esm2017")}WT();/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $T=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Zy=(...t)=>t.filter((e,r,s)=>!!e&&e.trim()!==""&&s.indexOf(e)===r).join(" ").trim();/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var qT={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KT=gi.forwardRef(({color:t="currentColor",size:e=24,strokeWidth:r=2,absoluteStrokeWidth:s,className:a="",children:u,iconNode:c,...f},p)=>gi.createElement("svg",{ref:p,...qT,width:e,height:e,stroke:t,strokeWidth:s?Number(r)*24/Number(e):r,className:Zy("lucide",a),...f},[...c.map(([g,y])=>gi.createElement(g,y)),...Array.isArray(u)?u:[u]]));/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=(t,e)=>{const r=gi.forwardRef(({className:s,...a},u)=>gi.createElement(KT,{ref:u,iconNode:e,className:Zy(`lucide-${$T(t)}`,s),...a}));return r.displayName=`${t}`,r};/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IR=x("Activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NR=x("Anchor",[["path",{d:"M12 22V8",key:"qkxhtm"}],["path",{d:"M5 12H2a10 10 0 0 0 20 0h-3",key:"1hv3nh"}],["circle",{cx:"12",cy:"5",r:"3",key:"rqqgnr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RR=x("ArrowDown",[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PR=x("ArrowUp",[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AR=x("BellOff",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742",key:"178tsu"}],["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05",key:"1hqiys"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xR=x("Bell",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OR=x("BookOpen",[["path",{d:"M12 7v14",key:"1akyts"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",key:"ruj8y"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MR=x("Bot",[["path",{d:"M12 8V4H8",key:"hb8ula"}],["rect",{width:"16",height:"12",x:"4",y:"8",rx:"2",key:"enze0r"}],["path",{d:"M2 14h2",key:"vft8re"}],["path",{d:"M20 14h2",key:"4cs60a"}],["path",{d:"M15 13v2",key:"1xurst"}],["path",{d:"M9 13v2",key:"rq6x2g"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bR=x("Box",[["path",{d:"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",key:"hh9hay"}],["path",{d:"m3.3 7 8.7 5 8.7-5",key:"g66t2b"}],["path",{d:"M12 22V12",key:"d0xqtd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DR=x("CalendarClock",[["path",{d:"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5",key:"1osxxc"}],["path",{d:"M16 2v4",key:"4m81vk"}],["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M3 10h5",key:"r794hk"}],["path",{d:"M17.5 17.5 16 16.3V14",key:"akvzfd"}],["circle",{cx:"16",cy:"16",r:"6",key:"qoo3c4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LR=x("Camera",[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",key:"1tc9qg"}],["circle",{cx:"12",cy:"13",r:"3",key:"1vg3eu"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FR=x("Check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UR=x("ChevronDown",[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zR=x("ChevronLeft",[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BR=x("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VR=x("ChevronUp",[["path",{d:"m18 15-6-6-6 6",key:"153udz"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jR=x("CircleAlert",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HR=x("CircleCheckBig",[["path",{d:"M21.801 10A10 10 0 1 1 17 3.335",key:"yps3ct"}],["path",{d:"m9 11 3 3L22 4",key:"1pflzl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WR=x("CircleCheck",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $R=x("CircleHelp",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3",key:"1u773s"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qR=x("ClipboardPaste",[["path",{d:"M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z",key:"1pp7kr"}],["path",{d:"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10",key:"2ik1ml"}],["path",{d:"m17 10 4 4-4 4",key:"vp2hj1"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KR=x("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GR=x("CloudOff",[["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193",key:"yfwify"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07",key:"jlfiyv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QR=x("Construction",[["rect",{x:"2",y:"6",width:"20",height:"8",rx:"1",key:"1estib"}],["path",{d:"M17 14v7",key:"7m2elx"}],["path",{d:"M7 14v7",key:"1cm7wv"}],["path",{d:"M17 3v3",key:"1v4jwn"}],["path",{d:"M7 3v3",key:"7o6guu"}],["path",{d:"M10 14 2.3 6.3",key:"1023jk"}],["path",{d:"m14 6 7.7 7.7",key:"1s8pl2"}],["path",{d:"m8 6 8 8",key:"hl96qh"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YR=x("Copy",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XR=x("Database",[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3",key:"msslwz"}],["path",{d:"M3 5V19A9 3 0 0 0 21 19V5",key:"1wlel7"}],["path",{d:"M3 12A9 3 0 0 0 21 12",key:"mv7ke4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JR=x("Dices",[["rect",{width:"12",height:"12",x:"2",y:"10",rx:"2",ry:"2",key:"6agr2n"}],["path",{d:"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6",key:"1o487t"}],["path",{d:"M6 18h.01",key:"uhywen"}],["path",{d:"M10 14h.01",key:"ssrbsk"}],["path",{d:"M15 6h.01",key:"cblpky"}],["path",{d:"M18 9h.01",key:"2061c0"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZR=x("DoorOpen",[["path",{d:"M13 4h3a2 2 0 0 1 2 2v14",key:"hrm0s9"}],["path",{d:"M2 20h3",key:"1gaodv"}],["path",{d:"M13 20h9",key:"s90cdi"}],["path",{d:"M10 12v.01",key:"vx6srw"}],["path",{d:"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z",key:"199qr4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eP=x("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tP=x("EllipsisVertical",[["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["circle",{cx:"12",cy:"5",r:"1",key:"gxeob9"}],["circle",{cx:"12",cy:"19",r:"1",key:"lyex9k"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nP=x("ExternalLink",[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rP=x("EyeOff",[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",key:"ct8e1f"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242",key:"151rxh"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",key:"13bj9a"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iP=x("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sP=x("FileDown",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M12 18v-6",key:"17g6i2"}],["path",{d:"m9 15 3 3 3-3",key:"1npd3o"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oP=x("FileSpreadsheet",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M8 13h2",key:"yr2amv"}],["path",{d:"M14 13h2",key:"un5t4a"}],["path",{d:"M8 17h2",key:"2yhykz"}],["path",{d:"M14 17h2",key:"10kma7"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aP=x("FileText",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lP=x("FileWarning",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uP=x("FlaskConical",[["path",{d:"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2",key:"18mbvz"}],["path",{d:"M6.453 15h11.094",key:"3shlmq"}],["path",{d:"M8.5 2h7",key:"csnxdl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cP=x("FolderOpen",[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",key:"usdka0"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dP=x("Hand",[["path",{d:"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2",key:"1fvzgz"}],["path",{d:"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2",key:"1kc0my"}],["path",{d:"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8",key:"10h0bg"}],["path",{d:"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",key:"1s1gnw"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hP=x("Hash",[["line",{x1:"4",x2:"20",y1:"9",y2:"9",key:"4lhtct"}],["line",{x1:"4",x2:"20",y1:"15",y2:"15",key:"vyu0kd"}],["line",{x1:"10",x2:"8",y1:"3",y2:"21",key:"1ggp8o"}],["line",{x1:"16",x2:"14",y1:"3",y2:"21",key:"weycgp"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fP=x("History",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pP=x("House",[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",key:"5wwlr5"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",key:"1d0kgt"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mP=x("Info",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 16v-4",key:"1dtifu"}],["path",{d:"M12 8h.01",key:"e9boi3"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gP=x("Key",[["path",{d:"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4",key:"g0fldk"}],["path",{d:"m21 2-9.6 9.6",key:"1j0ho8"}],["circle",{cx:"7.5",cy:"15.5",r:"5.5",key:"yqb3hr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _P=x("Languages",[["path",{d:"m5 8 6 6",key:"1wu5hv"}],["path",{d:"m4 14 6-6 2-3",key:"1k1g8d"}],["path",{d:"M2 5h12",key:"or177f"}],["path",{d:"M7 2h1",key:"1t2jsx"}],["path",{d:"m22 22-5-10-5 10",key:"don7ne"}],["path",{d:"M14 18h6",key:"1m8k6r"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yP=x("Layers",[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vP=x("LayoutGrid",[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1",key:"1g98yp"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1",key:"6d4xhi"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1",key:"nxv5o0"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1",key:"1bb6yr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wP=x("Library",[["path",{d:"m16 6 4 14",key:"ji33uf"}],["path",{d:"M12 6v14",key:"1n7gus"}],["path",{d:"M8 8v12",key:"1gg7y9"}],["path",{d:"M4 4v16",key:"6qkkli"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kP=x("Link2",[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2",key:"8i5ue5"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2",key:"1b9ql8"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12",key:"1jonct"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EP=x("LoaderCircle",[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CP=x("Loader",[["path",{d:"M12 2v4",key:"3427ic"}],["path",{d:"m16.2 7.8 2.9-2.9",key:"r700ao"}],["path",{d:"M18 12h4",key:"wj9ykh"}],["path",{d:"m16.2 16.2 2.9 2.9",key:"1bxg5t"}],["path",{d:"M12 18v4",key:"jadmvz"}],["path",{d:"m4.9 19.1 2.9-2.9",key:"bwix9q"}],["path",{d:"M2 12h4",key:"j09sii"}],["path",{d:"m4.9 4.9 2.9 2.9",key:"giyufr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SP=x("LockOpen",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 9.9-1",key:"1mm8w8"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TP=x("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IP=x("LogIn",[["path",{d:"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4",key:"u53s6r"}],["polyline",{points:"10 17 15 12 10 7",key:"1ail0h"}],["line",{x1:"15",x2:"3",y1:"12",y2:"12",key:"v6grx8"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NP=x("LogOut",[["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",key:"1uf3rs"}],["polyline",{points:"16 17 21 12 16 7",key:"1gabdz"}],["line",{x1:"21",x2:"9",y1:"12",y2:"12",key:"1uyos4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RP=x("MapPin",[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",key:"1r0f0z"}],["circle",{cx:"12",cy:"10",r:"3",key:"ilqhr7"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PP=x("MessageCircle",[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z",key:"vv11sd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AP=x("MessageSquareReply",[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",key:"1lielz"}],["path",{d:"m10 7-3 3 3 3",key:"1eugdv"}],["path",{d:"M17 13v-1a2 2 0 0 0-2-2H7",key:"ernfh3"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xP=x("MicOff",[["line",{x1:"2",x2:"22",y1:"2",y2:"22",key:"a6p6uj"}],["path",{d:"M18.89 13.23A7.12 7.12 0 0 0 19 12v-2",key:"80xlxr"}],["path",{d:"M5 10v2a7 7 0 0 0 12 5",key:"p2k8kg"}],["path",{d:"M15 9.34V5a3 3 0 0 0-5.68-1.33",key:"1gzdoj"}],["path",{d:"M9 9v3a3 3 0 0 0 5.12 2.12",key:"r2i35w"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22",key:"x3vr5v"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OP=x("Mic",[["path",{d:"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z",key:"131961"}],["path",{d:"M19 10v2a7 7 0 0 1-14 0v-2",key:"1vc78b"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22",key:"x3vr5v"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MP=x("NotebookPen",[["path",{d:"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4",key:"re6nr2"}],["path",{d:"M2 6h4",key:"aawbzj"}],["path",{d:"M2 10h4",key:"l0bgd4"}],["path",{d:"M2 14h4",key:"1gsvsf"}],["path",{d:"M2 18h4",key:"1bu2t1"}],["path",{d:"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z",key:"pqwjuv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bP=x("OctagonAlert",[["path",{d:"M12 16h.01",key:"1drbdi"}],["path",{d:"M12 8v4",key:"1got3b"}],["path",{d:"M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z",key:"1fd625"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DP=x("Package",[["path",{d:"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",key:"1a0edw"}],["path",{d:"M12 22V12",key:"d0xqtd"}],["path",{d:"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7",key:"yx3hmr"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LP=x("Pause",[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FP=x("PenLine",[["path",{d:"M12 20h9",key:"t2du7b"}],["path",{d:"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z",key:"1ykcvy"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UP=x("Pencil",[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",key:"1a8usu"}],["path",{d:"m15 5 4 4",key:"1mk7zo"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zP=x("Phone",[["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",key:"foiqr5"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BP=x("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VP=x("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jP=x("Printer",[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",key:"143wyd"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",key:"1itne7"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1",key:"1ue0tg"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HP=x("QrCode",[["rect",{width:"5",height:"5",x:"3",y:"3",rx:"1",key:"1tu5fj"}],["rect",{width:"5",height:"5",x:"16",y:"3",rx:"1",key:"1v8r4q"}],["rect",{width:"5",height:"5",x:"3",y:"16",rx:"1",key:"1x03jg"}],["path",{d:"M21 16h-3a2 2 0 0 0-2 2v3",key:"177gqh"}],["path",{d:"M21 21v.01",key:"ents32"}],["path",{d:"M12 7v3a2 2 0 0 1-2 2H7",key:"8crl2c"}],["path",{d:"M3 12h.01",key:"nlz23k"}],["path",{d:"M12 3h.01",key:"n36tog"}],["path",{d:"M12 16v.01",key:"133mhm"}],["path",{d:"M16 12h1",key:"1slzba"}],["path",{d:"M21 12v.01",key:"1lwtk9"}],["path",{d:"M12 21v-1",key:"1880an"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WP=x("RefreshCw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $P=x("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qP=x("Save",[["path",{d:"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",key:"1c8476"}],["path",{d:"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",key:"1ydtos"}],["path",{d:"M7 3v4a1 1 0 0 0 1 1h7",key:"t51u73"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KP=x("Search",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GP=x("SendHorizontal",[["path",{d:"M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z",key:"117uat"}],["path",{d:"M6 12h16",key:"s4cdu5"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QP=x("Send",[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",key:"1ffxy3"}],["path",{d:"m21.854 2.147-10.94 10.939",key:"12cjpa"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YP=x("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XP=x("Shield",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JP=x("Ship",[["path",{d:"M12 10.189V14",key:"1p8cqu"}],["path",{d:"M12 2v3",key:"qbqxhf"}],["path",{d:"M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6",key:"qpkstq"}],["path",{d:"M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76",key:"7tigtc"}],["path",{d:"M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",key:"1924j5"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZP=x("Snowflake",[["path",{d:"m10 20-1.25-2.5L6 18",key:"18frcb"}],["path",{d:"M10 4 8.75 6.5 6 6",key:"7mghy3"}],["path",{d:"m14 20 1.25-2.5L18 18",key:"1chtki"}],["path",{d:"m14 4 1.25 2.5L18 6",key:"1b4wsy"}],["path",{d:"m17 21-3-6h-4",key:"15hhxa"}],["path",{d:"m17 3-3 6 1.5 3",key:"11697g"}],["path",{d:"M2 12h6.5L10 9",key:"kv9z4n"}],["path",{d:"m20 10-1.5 2 1.5 2",key:"1swlpi"}],["path",{d:"M22 12h-6.5L14 15",key:"1mxi28"}],["path",{d:"m4 10 1.5 2L4 14",key:"k9enpj"}],["path",{d:"m7 21 3-6-1.5-3",key:"j8hb9u"}],["path",{d:"m7 3 3 6h4",key:"1otusx"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eA=x("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tA=x("Star",[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",key:"r04s7s"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nA=x("StickyNote",[["path",{d:"M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z",key:"qazsjp"}],["path",{d:"M15 3v4a2 2 0 0 0 2 2h4",key:"40519r"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rA=x("Sun",[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iA=x("Thermometer",[["path",{d:"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z",key:"17jzev"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sA=x("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oA=x("TriangleAlert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aA=x("Truck",[["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2",key:"wrbu53"}],["path",{d:"M15 18H9",key:"1lyqi6"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14",key:"lysw3i"}],["circle",{cx:"17",cy:"18",r:"2",key:"332jqn"}],["circle",{cx:"7",cy:"18",r:"2",key:"19iecd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lA=x("Type",[["polyline",{points:"4 7 4 4 20 4 20 7",key:"1nosan"}],["line",{x1:"9",x2:"15",y1:"20",y2:"20",key:"swin9y"}],["line",{x1:"12",x2:"12",y1:"4",y2:"20",key:"1tx1rr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uA=x("Undo2",[["path",{d:"M9 14 4 9l5-5",key:"102s5s"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",key:"f3b9sd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cA=x("Upload",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"17 8 12 3 7 8",key:"t8dd8p"}],["line",{x1:"12",x2:"12",y1:"3",y2:"15",key:"widbto"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dA=x("UserPlus",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}],["line",{x1:"19",x2:"19",y1:"8",y2:"14",key:"1bvyxn"}],["line",{x1:"22",x2:"16",y1:"11",y2:"11",key:"1shjgl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hA=x("Users",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87",key:"kshegd"}],["path",{d:"M16 3.13a4 4 0 0 1 0 7.75",key:"1da9ce"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fA=x("Volume2",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["path",{d:"M16 9a5 5 0 0 1 0 6",key:"1q6k2b"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728",key:"ijwkga"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pA=x("VolumeX",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15",key:"1ewh16"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15",key:"5ykzw1"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mA=x("Wrench",[["path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",key:"cbrjhi"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gA=x("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);var _A=Xg();function ev(t,e){var r={};for(var s in t)Object.prototype.hasOwnProperty.call(t,s)&&e.indexOf(s)<0&&(r[s]=t[s]);if(t!=null&&typeof Object.getOwnPropertySymbols=="function")for(var a=0,s=Object.getOwnPropertySymbols(t);a<s.length;a++)e.indexOf(s[a])<0&&Object.prototype.propertyIsEnumerable.call(t,s[a])&&(r[s[a]]=t[s[a]]);return r}function tv(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const GT=tv,nv=new Br("auth","Firebase",tv());/**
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
 */const Ba=new Sd("@firebase/auth");function QT(t,...e){Ba.logLevel<=me.WARN&&Ba.warn(`Auth (${Ws}): ${t}`,...e)}function Ea(t,...e){Ba.logLevel<=me.ERROR&&Ba.error(`Auth (${Ws}): ${t}`,...e)}/**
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
 */function Va(t,...e){throw _h(t,...e)}function rv(t,...e){return _h(t,...e)}function iv(t,e,r){const s=Object.assign(Object.assign({},GT()),{[e]:r});return new Br("auth","Firebase",s).create(e,{appName:t.name})}function Ps(t){return iv(t,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function _h(t,...e){if(typeof t!="string"){const r=e[0],s=[...e.slice(1)];return s[0]&&(s[0].appName=t.name),t._errorFactory.create(r,...s)}return nv.create(t,...e)}function ce(t,e,...r){if(!t)throw _h(e,...r)}function As(t){const e="INTERNAL ASSERTION FAILED: "+t;throw Ea(e),new Error(e)}function ja(t,e){t||As(e)}function YT(){return Pg()==="http:"||Pg()==="https:"}function Pg(){var t;return typeof self<"u"&&((t=self.location)===null||t===void 0?void 0:t.protocol)||null}/**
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
 */function XT(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(YT()||hw()||"connection"in navigator)?navigator.onLine:!0}function JT(){if(typeof navigator>"u")return null;const t=navigator;return t.languages&&t.languages[0]||t.language||null}/**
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
 */class no{constructor(e,r){this.shortDelay=e,this.longDelay=r,ja(r>e,"Short delay should be less than long delay!"),this.isMobile=Ed()||a_()}get(){return XT()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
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
 */function ZT(t,e){ja(t.emulator,"Emulator should always be set here");const{url:r}=t.emulator;return e?`${r}${e.startsWith("/")?e.slice(1):e}`:r}/**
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
 */class sv{static initialize(e,r,s){this.fetchImpl=e,r&&(this.headersImpl=r),s&&(this.responseImpl=s)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;As("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;As("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;As("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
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
 */const eI={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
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
 */const tI=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],nI=new no(3e4,6e4);function yh(t,e){return t.tenantId&&!e.tenantId?Object.assign(Object.assign({},e),{tenantId:t.tenantId}):e}async function ro(t,e,r,s,a={}){return ov(t,a,async()=>{let u={},c={};s&&(e==="GET"?c=s:u={body:JSON.stringify(s)});const f=Cd(Object.assign({key:t.config.apiKey},c)).slice(1),p=await t._getAdditionalHeaders();p["Content-Type"]="application/json",t.languageCode&&(p["X-Firebase-Locale"]=t.languageCode);const g=Object.assign({method:e,headers:p},u);return dw()||(g.referrerPolicy="no-referrer"),t.emulatorConfig&&zr(t.emulatorConfig.host)&&(g.credentials="include"),sv.fetch()(await av(t,t.config.apiHost,r,f),g)})}async function ov(t,e,r){t._canInitEmulator=!1;const s=Object.assign(Object.assign({},eI),e);try{const a=new iI(t),u=await Promise.race([r(),a.promise]);a.clearNetworkTimeout();const c=await u.json();if("needConfirmation"in c)throw ka(t,"account-exists-with-different-credential",c);if(u.ok&&!("errorMessage"in c))return c;{const f=u.ok?c.errorMessage:c.error.message,[p,g]=f.split(" : ");if(p==="FEDERATED_USER_ID_ALREADY_LINKED")throw ka(t,"credential-already-in-use",c);if(p==="EMAIL_EXISTS")throw ka(t,"email-already-in-use",c);if(p==="USER_DISABLED")throw ka(t,"user-disabled",c);const y=s[p]||p.toLowerCase().replace(/[_\s]+/g,"-");if(g)throw iv(t,y,g);Va(t,y)}}catch(a){if(a instanceof Pn)throw a;Va(t,"network-request-failed",{message:String(a)})}}async function rI(t,e,r,s,a={}){const u=await ro(t,e,r,s,a);return"mfaPendingCredential"in u&&Va(t,"multi-factor-auth-required",{_serverResponse:u}),u}async function av(t,e,r,s){const a=`${e}${r}?${s}`,u=t,c=u.config.emulator?ZT(t.config,a):`${t.config.apiScheme}://${a}`;return tI.includes(r)&&(await u._persistenceManagerAvailable,u._getPersistenceType()==="COOKIE")?u._getPersistence()._getFinalTarget(c).toString():c}class iI{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((r,s)=>{this.timer=setTimeout(()=>s(rv(this.auth,"network-request-failed")),nI.get())})}}function ka(t,e,r){const s={appName:t.name};r.email&&(s.email=r.email),r.phoneNumber&&(s.phoneNumber=r.phoneNumber);const a=rv(t,e,s);return a.customData._tokenResponse=r,a}/**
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
 */async function sI(t,e){return ro(t,"POST","/v1/accounts:delete",e)}async function Ha(t,e){return ro(t,"POST","/v1/accounts:lookup",e)}/**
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
 */function xs(t){if(t)try{const e=new Date(Number(t));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function oI(t,e=!1){const r=ge(t),s=await r.getIdToken(e),a=lv(s);ce(a&&a.exp&&a.auth_time&&a.iat,r.auth,"internal-error");const u=typeof a.firebase=="object"?a.firebase:void 0,c=u==null?void 0:u.sign_in_provider;return{claims:a,token:s,authTime:xs(Dc(a.auth_time)),issuedAtTime:xs(Dc(a.iat)),expirationTime:xs(Dc(a.exp)),signInProvider:c||null,signInSecondFactor:(u==null?void 0:u.sign_in_second_factor)||null}}function Dc(t){return Number(t)*1e3}function lv(t){const[e,r,s]=t.split(".");if(e===void 0||r===void 0||s===void 0)return Ea("JWT malformed, contained fewer than 3 sections"),null;try{const a=Sa(r);return a?JSON.parse(a):(Ea("Failed to decode base64 JWT payload"),null)}catch(a){return Ea("Caught error parsing JWT payload as JSON",a==null?void 0:a.toString()),null}}function Ag(t){const e=lv(t);return ce(e,"internal-error"),ce(typeof e.exp<"u","internal-error"),ce(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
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
 */async function md(t,e,r=!1){if(r)return e;try{return await e}catch(s){throw s instanceof Pn&&aI(s)&&t.auth.currentUser===t&&await t.auth.signOut(),s}}function aI({code:t}){return t==="auth/user-disabled"||t==="auth/user-token-expired"}/**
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
 */class lI{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){var r;if(e){const s=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),s}else{this.errorBackoff=3e4;const a=((r=this.user.stsTokenManager.expirationTime)!==null&&r!==void 0?r:0)-Date.now()-3e5;return Math.max(0,a)}}schedule(e=!1){if(!this.isRunning)return;const r=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},r)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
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
 */class gd{constructor(e,r){this.createdAt=e,this.lastLoginAt=r,this._initializeTime()}_initializeTime(){this.lastSignInTime=xs(this.lastLoginAt),this.creationTime=xs(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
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
 */async function Wa(t){var e;const r=t.auth,s=await t.getIdToken(),a=await md(t,Ha(r,{idToken:s}));ce(a==null?void 0:a.users.length,r,"internal-error");const u=a.users[0];t._notifyReloadListener(u);const c=!((e=u.providerUserInfo)===null||e===void 0)&&e.length?uv(u.providerUserInfo):[],f=cI(t.providerData,c),p=t.isAnonymous,g=!(t.email&&u.passwordHash)&&!(f!=null&&f.length),y=p?g:!1,v={uid:u.localId,displayName:u.displayName||null,photoURL:u.photoUrl||null,email:u.email||null,emailVerified:u.emailVerified||!1,phoneNumber:u.phoneNumber||null,tenantId:u.tenantId||null,providerData:f,metadata:new gd(u.createdAt,u.lastLoginAt),isAnonymous:y};Object.assign(t,v)}async function uI(t){const e=ge(t);await Wa(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function cI(t,e){return[...t.filter(s=>!e.some(a=>a.providerId===s.providerId)),...e]}function uv(t){return t.map(e=>{var{providerId:r}=e,s=ev(e,["providerId"]);return{providerId:r,uid:s.rawId||"",displayName:s.displayName||null,email:s.email||null,phoneNumber:s.phoneNumber||null,photoURL:s.photoUrl||null}})}/**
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
 */async function dI(t,e){const r=await ov(t,{},async()=>{const s=Cd({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:a,apiKey:u}=t.config,c=await av(t,a,"/v1/token",`key=${u}`),f=await t._getAdditionalHeaders();f["Content-Type"]="application/x-www-form-urlencoded";const p={method:"POST",headers:f,body:s};return t.emulatorConfig&&zr(t.emulatorConfig.host)&&(p.credentials="include"),sv.fetch()(c,p)});return{accessToken:r.access_token,expiresIn:r.expires_in,refreshToken:r.refresh_token}}async function hI(t,e){return ro(t,"POST","/v2/accounts:revokeToken",yh(t,e))}/**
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
 */class vi{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){ce(e.idToken,"internal-error"),ce(typeof e.idToken<"u","internal-error"),ce(typeof e.refreshToken<"u","internal-error");const r="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):Ag(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,r)}updateFromIdToken(e){ce(e.length!==0,"internal-error");const r=Ag(e);this.updateTokensAndExpiration(e,null,r)}async getToken(e,r=!1){return!r&&this.accessToken&&!this.isExpired?this.accessToken:(ce(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,r){const{accessToken:s,refreshToken:a,expiresIn:u}=await dI(e,r);this.updateTokensAndExpiration(s,a,Number(u))}updateTokensAndExpiration(e,r,s){this.refreshToken=r||null,this.accessToken=e||null,this.expirationTime=Date.now()+s*1e3}static fromJSON(e,r){const{refreshToken:s,accessToken:a,expirationTime:u}=r,c=new vi;return s&&(ce(typeof s=="string","internal-error",{appName:e}),c.refreshToken=s),a&&(ce(typeof a=="string","internal-error",{appName:e}),c.accessToken=a),u&&(ce(typeof u=="number","internal-error",{appName:e}),c.expirationTime=u),c}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new vi,this.toJSON())}_performRefresh(){return As("not implemented")}}/**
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
 */function Qn(t,e){ce(typeof t=="string"||typeof t>"u","internal-error",{appName:e})}class Zt{constructor(e){var{uid:r,auth:s,stsTokenManager:a}=e,u=ev(e,["uid","auth","stsTokenManager"]);this.providerId="firebase",this.proactiveRefresh=new lI(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=r,this.auth=s,this.stsTokenManager=a,this.accessToken=a.accessToken,this.displayName=u.displayName||null,this.email=u.email||null,this.emailVerified=u.emailVerified||!1,this.phoneNumber=u.phoneNumber||null,this.photoURL=u.photoURL||null,this.isAnonymous=u.isAnonymous||!1,this.tenantId=u.tenantId||null,this.providerData=u.providerData?[...u.providerData]:[],this.metadata=new gd(u.createdAt||void 0,u.lastLoginAt||void 0)}async getIdToken(e){const r=await md(this,this.stsTokenManager.getToken(this.auth,e));return ce(r,this.auth,"internal-error"),this.accessToken!==r&&(this.accessToken=r,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),r}getIdTokenResult(e){return oI(this,e)}reload(){return uI(this)}_assign(e){this!==e&&(ce(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(r=>Object.assign({},r)),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const r=new Zt(Object.assign(Object.assign({},this),{auth:e,stsTokenManager:this.stsTokenManager._clone()}));return r.metadata._copy(this.metadata),r}_onReload(e){ce(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,r=!1){let s=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),s=!0),r&&await Wa(this),await this.auth._persistUserIfCurrent(this),s&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(Sn(this.auth.app))return Promise.reject(Ps(this.auth));const e=await this.getIdToken();return await md(this,sI(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return Object.assign(Object.assign({uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>Object.assign({},e)),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId},this.metadata.toJSON()),{apiKey:this.auth.config.apiKey,appName:this.auth.name})}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,r){var s,a,u,c,f,p,g,y;const v=(s=r.displayName)!==null&&s!==void 0?s:void 0,w=(a=r.email)!==null&&a!==void 0?a:void 0,N=(u=r.phoneNumber)!==null&&u!==void 0?u:void 0,D=(c=r.photoURL)!==null&&c!==void 0?c:void 0,U=(f=r.tenantId)!==null&&f!==void 0?f:void 0,z=(p=r._redirectEventId)!==null&&p!==void 0?p:void 0,he=(g=r.createdAt)!==null&&g!==void 0?g:void 0,ue=(y=r.lastLoginAt)!==null&&y!==void 0?y:void 0,{uid:re,emailVerified:Z,isAnonymous:Ue,providerData:Ne,stsTokenManager:ze}=r;ce(re&&ze,e,"internal-error");const He=vi.fromJSON(this.name,ze);ce(typeof re=="string",e,"internal-error"),Qn(v,e.name),Qn(w,e.name),ce(typeof Z=="boolean",e,"internal-error"),ce(typeof Ue=="boolean",e,"internal-error"),Qn(N,e.name),Qn(D,e.name),Qn(U,e.name),Qn(z,e.name),Qn(he,e.name),Qn(ue,e.name);const At=new Zt({uid:re,auth:e,email:w,emailVerified:Z,displayName:v,isAnonymous:Ue,photoURL:D,phoneNumber:N,tenantId:U,stsTokenManager:He,createdAt:he,lastLoginAt:ue});return Ne&&Array.isArray(Ne)&&(At.providerData=Ne.map(jt=>Object.assign({},jt))),z&&(At._redirectEventId=z),At}static async _fromIdTokenResponse(e,r,s=!1){const a=new vi;a.updateFromServerResponse(r);const u=new Zt({uid:r.localId,auth:e,stsTokenManager:a,isAnonymous:s});return await Wa(u),u}static async _fromGetAccountInfoResponse(e,r,s){const a=r.users[0];ce(a.localId!==void 0,"internal-error");const u=a.providerUserInfo!==void 0?uv(a.providerUserInfo):[],c=!(a.email&&a.passwordHash)&&!(u!=null&&u.length),f=new vi;f.updateFromIdToken(s);const p=new Zt({uid:a.localId,auth:e,stsTokenManager:f,isAnonymous:c}),g={uid:a.localId,displayName:a.displayName||null,photoURL:a.photoUrl||null,email:a.email||null,emailVerified:a.emailVerified||!1,phoneNumber:a.phoneNumber||null,tenantId:a.tenantId||null,providerData:u,metadata:new gd(a.createdAt,a.lastLoginAt),isAnonymous:!(a.email&&a.passwordHash)&&!(u!=null&&u.length)};return Object.assign(p,g),p}}/**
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
 */const xg=new Map;function Ir(t){ja(t instanceof Function,"Expected a class definition");let e=xg.get(t);return e?(ja(e instanceof t,"Instance stored in cache mismatched with class"),e):(e=new t,xg.set(t,e),e)}/**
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
 */class cv{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,r){this.storage[e]=r}async _get(e){const r=this.storage[e];return r===void 0?null:r}async _remove(e){delete this.storage[e]}_addListener(e,r){}_removeListener(e,r){}}cv.type="NONE";const Og=cv;/**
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
 */function Lc(t,e,r){return`firebase:${t}:${e}:${r}`}class wi{constructor(e,r,s){this.persistence=e,this.auth=r,this.userKey=s;const{config:a,name:u}=this.auth;this.fullUserKey=Lc(this.userKey,a.apiKey,u),this.fullPersistenceKey=Lc("persistence",a.apiKey,u),this.boundEventHandler=r._onStorageEvent.bind(r),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const r=await Ha(this.auth,{idToken:e}).catch(()=>{});return r?Zt._fromGetAccountInfoResponse(this.auth,r,e):null}return Zt._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const r=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,r)return this.setCurrentUser(r)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,r,s="authUser"){if(!r.length)return new wi(Ir(Og),e,s);const a=(await Promise.all(r.map(async g=>{if(await g._isAvailable())return g}))).filter(g=>g);let u=a[0]||Ir(Og);const c=Lc(s,e.config.apiKey,e.name);let f=null;for(const g of r)try{const y=await g._get(c);if(y){let v;if(typeof y=="string"){const w=await Ha(e,{idToken:y}).catch(()=>{});if(!w)break;v=await Zt._fromGetAccountInfoResponse(e,w,y)}else v=Zt._fromJSON(e,y);g!==u&&(f=v),u=g;break}}catch{}const p=a.filter(g=>g._shouldAllowMigration);return!u._shouldAllowMigration||!p.length?new wi(u,e,s):(u=p[0],f&&await u._set(c,f.toJSON()),await Promise.all(r.map(async g=>{if(g!==u)try{await g._remove(c)}catch{}})),new wi(u,e,s))}}/**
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
 */function Mg(t){const e=t.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(dv(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(fI(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(fv(e))return"Blackberry";if(pv(e))return"Webos";if(pI(e))return"Safari";if((e.includes("chrome/")||mI(e))&&!e.includes("edge/"))return"Chrome";if(hv(e))return"Android";{const r=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,s=t.match(r);if((s==null?void 0:s.length)===2)return s[1]}return"Other"}function fI(t=Rt()){return/firefox\//i.test(t)}function pI(t=Rt()){const e=t.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function mI(t=Rt()){return/crios\//i.test(t)}function dv(t=Rt()){return/iemobile/i.test(t)}function hv(t=Rt()){return/android/i.test(t)}function fv(t=Rt()){return/blackberry/i.test(t)}function pv(t=Rt()){return/webos/i.test(t)}function gI(t=Rt()){return/iphone|ipad|ipod/i.test(t)||/macintosh/i.test(t)&&/mobile/i.test(t)}function _I(){return fw()&&document.documentMode===10}function yI(t=Rt()){return gI(t)||hv(t)||pv(t)||fv(t)||/windows phone/i.test(t)||dv(t)}/**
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
 */function mv(t,e=[]){let r;switch(t){case"Browser":r=Mg(Rt());break;case"Worker":r=`${Mg(Rt())}-${t}`;break;default:r=t}const s=e.length?e.join(","):"FirebaseCore-web";return`${r}/JsCore/${Ws}/${s}`}/**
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
 */class vI{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,r){const s=u=>new Promise((c,f)=>{try{const p=e(u);c(p)}catch(p){f(p)}});s.onAbort=r,this.queue.push(s);const a=this.queue.length-1;return()=>{this.queue[a]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const r=[];try{for(const s of this.queue)await s(e),s.onAbort&&r.push(s.onAbort)}catch(s){r.reverse();for(const a of r)try{a()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:s==null?void 0:s.message})}}}/**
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
 */async function wI(t,e={}){return ro(t,"GET","/v2/passwordPolicy",yh(t,e))}/**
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
 */const kI=6;class EI{constructor(e){var r,s,a,u;const c=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=(r=c.minPasswordLength)!==null&&r!==void 0?r:kI,c.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=c.maxPasswordLength),c.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=c.containsLowercaseCharacter),c.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=c.containsUppercaseCharacter),c.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=c.containsNumericCharacter),c.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=c.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=(a=(s=e.allowedNonAlphanumericCharacters)===null||s===void 0?void 0:s.join(""))!==null&&a!==void 0?a:"",this.forceUpgradeOnSignin=(u=e.forceUpgradeOnSignin)!==null&&u!==void 0?u:!1,this.schemaVersion=e.schemaVersion}validatePassword(e){var r,s,a,u,c,f;const p={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,p),this.validatePasswordCharacterOptions(e,p),p.isValid&&(p.isValid=(r=p.meetsMinPasswordLength)!==null&&r!==void 0?r:!0),p.isValid&&(p.isValid=(s=p.meetsMaxPasswordLength)!==null&&s!==void 0?s:!0),p.isValid&&(p.isValid=(a=p.containsLowercaseLetter)!==null&&a!==void 0?a:!0),p.isValid&&(p.isValid=(u=p.containsUppercaseLetter)!==null&&u!==void 0?u:!0),p.isValid&&(p.isValid=(c=p.containsNumericCharacter)!==null&&c!==void 0?c:!0),p.isValid&&(p.isValid=(f=p.containsNonAlphanumericCharacter)!==null&&f!==void 0?f:!0),p}validatePasswordLengthOptions(e,r){const s=this.customStrengthOptions.minPasswordLength,a=this.customStrengthOptions.maxPasswordLength;s&&(r.meetsMinPasswordLength=e.length>=s),a&&(r.meetsMaxPasswordLength=e.length<=a)}validatePasswordCharacterOptions(e,r){this.updatePasswordCharacterOptionsStatuses(r,!1,!1,!1,!1);let s;for(let a=0;a<e.length;a++)s=e.charAt(a),this.updatePasswordCharacterOptionsStatuses(r,s>="a"&&s<="z",s>="A"&&s<="Z",s>="0"&&s<="9",this.allowedNonAlphanumericCharacters.includes(s))}updatePasswordCharacterOptionsStatuses(e,r,s,a,u){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=r)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=s)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=a)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=u))}}/**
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
 */class CI{constructor(e,r,s,a){this.app=e,this.heartbeatServiceProvider=r,this.appCheckServiceProvider=s,this.config=a,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new bg(this),this.idTokenSubscription=new bg(this),this.beforeStateQueue=new vI(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=nv,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=a.sdkClientVersion,this._persistenceManagerAvailable=new Promise(u=>this._resolvePersistenceManagerAvailable=u)}_initializeWithPersistence(e,r){return r&&(this._popupRedirectResolver=Ir(r)),this._initializationPromise=this.queue(async()=>{var s,a,u;if(!this._deleted&&(this.persistenceManager=await wi.create(this,e),(s=this._resolvePersistenceManagerAvailable)===null||s===void 0||s.call(this),!this._deleted)){if(!((a=this._popupRedirectResolver)===null||a===void 0)&&a._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(r),this.lastNotifiedUid=((u=this.currentUser)===null||u===void 0?void 0:u.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const r=await Ha(this,{idToken:e}),s=await Zt._fromGetAccountInfoResponse(this,r,e);await this.directlySetCurrentUser(s)}catch(r){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",r),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var r;if(Sn(this.app)){const c=this.app.settings.authIdToken;return c?new Promise(f=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(c).then(f,f))}):this.directlySetCurrentUser(null)}const s=await this.assertedPersistence.getCurrentUser();let a=s,u=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const c=(r=this.redirectUser)===null||r===void 0?void 0:r._redirectEventId,f=a==null?void 0:a._redirectEventId,p=await this.tryRedirectSignIn(e);(!c||c===f)&&(p!=null&&p.user)&&(a=p.user,u=!0)}if(!a)return this.directlySetCurrentUser(null);if(!a._redirectEventId){if(u)try{await this.beforeStateQueue.runMiddleware(a)}catch(c){a=s,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(c))}return a?this.reloadAndSetCurrentUserOrClear(a):this.directlySetCurrentUser(null)}return ce(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===a._redirectEventId?this.directlySetCurrentUser(a):this.reloadAndSetCurrentUserOrClear(a)}async tryRedirectSignIn(e){let r=null;try{r=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return r}async reloadAndSetCurrentUserOrClear(e){try{await Wa(e)}catch(r){if((r==null?void 0:r.code)!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=JT()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(Sn(this.app))return Promise.reject(Ps(this));const r=e?ge(e):null;return r&&ce(r.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(r&&r._clone(this))}async _updateCurrentUser(e,r=!1){if(!this._deleted)return e&&ce(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),r||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return Sn(this.app)?Promise.reject(Ps(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return Sn(this.app)?Promise.reject(Ps(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(Ir(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const r=this._getPasswordPolicyInternal();return r.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):r.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await wI(this),r=new EI(e);this.tenantId===null?this._projectPasswordPolicy=r:this._tenantPasswordPolicies[this.tenantId]=r}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Br("auth","Firebase",e())}onAuthStateChanged(e,r,s){return this.registerStateListener(this.authStateSubscription,e,r,s)}beforeAuthStateChanged(e,r){return this.beforeStateQueue.pushCallback(e,r)}onIdTokenChanged(e,r,s){return this.registerStateListener(this.idTokenSubscription,e,r,s)}authStateReady(){return new Promise((e,r)=>{if(this.currentUser)e();else{const s=this.onAuthStateChanged(()=>{s(),e()},r)}})}async revokeAccessToken(e){if(this.currentUser){const r=await this.currentUser.getIdToken(),s={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:r};this.tenantId!=null&&(s.tenantId=this.tenantId),await hI(this,s)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)===null||e===void 0?void 0:e.toJSON()}}async _setRedirectUser(e,r){const s=await this.getOrInitRedirectPersistenceManager(r);return e===null?s.removeCurrentUser():s.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const r=e&&Ir(e)||this._popupRedirectResolver;ce(r,this,"argument-error"),this.redirectPersistenceManager=await wi.create(this,[Ir(r._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var r,s;return this._isInitialized&&await this.queue(async()=>{}),((r=this._currentUser)===null||r===void 0?void 0:r._redirectEventId)===e?this._currentUser:((s=this.redirectUser)===null||s===void 0?void 0:s._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var e,r;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const s=(r=(e=this.currentUser)===null||e===void 0?void 0:e.uid)!==null&&r!==void 0?r:null;this.lastNotifiedUid!==s&&(this.lastNotifiedUid=s,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,r,s,a){if(this._deleted)return()=>{};const u=typeof r=="function"?r:r.next.bind(r);let c=!1;const f=this._isInitialized?Promise.resolve():this._initializationPromise;if(ce(f,this,"internal-error"),f.then(()=>{c||u(this.currentUser)}),typeof r=="function"){const p=e.addObserver(r,s,a);return()=>{c=!0,p()}}else{const p=e.addObserver(r);return()=>{c=!0,p()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return ce(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=mv(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var e;const r={"X-Client-Version":this.clientVersion};this.app.options.appId&&(r["X-Firebase-gmpid"]=this.app.options.appId);const s=await((e=this.heartbeatServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getHeartbeatsHeader());s&&(r["X-Firebase-Client"]=s);const a=await this._getAppCheckToken();return a&&(r["X-Firebase-AppCheck"]=a),r}async _getAppCheckToken(){var e;if(Sn(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const r=await((e=this.appCheckServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getToken());return r!=null&&r.error&&QT(`Error while retrieving App Check token: ${r.error}`),r==null?void 0:r.token}}function gv(t){return ge(t)}class bg{constructor(e){this.auth=e,this.observer=null,this.addObserver=Ew(r=>this.observer=r)}get next(){return ce(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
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
 */function yA(t,e){const r=Ni(t,"auth");if(r.isInitialized()){const a=r.getImmediate(),u=r.getOptions();if(Ms(u,e??{}))return a;Va(a,"already-initialized")}return r.initialize({options:e})}function SI(t,e){const r=(e==null?void 0:e.persistence)||[],s=(Array.isArray(r)?r:[r]).map(Ir);e!=null&&e.errorMap&&t._updateErrorMap(e.errorMap),t._initializeWithPersistence(s,e==null?void 0:e.popupRedirectResolver)}/**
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
 */async function TI(t,e){return rI(t,"POST","/v1/accounts:signUp",yh(t,e))}/**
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
 */class js{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,r,s,a=!1){const u=await Zt._fromIdTokenResponse(e,s,a),c=Dg(s);return new js({user:u,providerId:c,_tokenResponse:s,operationType:r})}static async _forOperation(e,r,s){await e._updateTokensIfNecessary(s,!0);const a=Dg(s);return new js({user:e,providerId:a,_tokenResponse:s,operationType:r})}}function Dg(t){return t.providerId?t.providerId:"phoneNumber"in t?"phone":null}/**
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
 */async function vA(t){var e;if(Sn(t.app))return Promise.reject(Ps(t));const r=gv(t);if(await r._initializationPromise,!((e=r.currentUser)===null||e===void 0)&&e.isAnonymous)return new js({user:r.currentUser,providerId:null,operationType:"signIn"});const s=await TI(r,{returnSecureToken:!0}),a=await js._fromIdTokenResponse(r,"signIn",s,!0);return await r._updateCurrentUser(a.user),a}function wA(t,e,r,s){return ge(t).onIdTokenChanged(e,r,s)}const $a="__sak";/**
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
 */class _v{constructor(e,r){this.storageRetriever=e,this.type=r}_isAvailable(){try{return this.storage?(this.storage.setItem($a,"1"),this.storage.removeItem($a),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,r){return this.storage.setItem(e,JSON.stringify(r)),Promise.resolve()}_get(e){const r=this.storage.getItem(e);return Promise.resolve(r?JSON.parse(r):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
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
 */const II=1e3,NI=10;class yv extends _v{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,r)=>this.onStorageEvent(e,r),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=yI(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const r of Object.keys(this.listeners)){const s=this.storage.getItem(r),a=this.localCache[r];s!==a&&e(r,a,s)}}onStorageEvent(e,r=!1){if(!e.key){this.forAllChangedKeys((c,f,p)=>{this.notifyListeners(c,p)});return}const s=e.key;r?this.detachListener():this.stopPolling();const a=()=>{const c=this.storage.getItem(s);!r&&this.localCache[s]===c||this.notifyListeners(s,c)},u=this.storage.getItem(s);_I()&&u!==e.newValue&&e.newValue!==e.oldValue?setTimeout(a,NI):a()}notifyListeners(e,r){this.localCache[e]=r;const s=this.listeners[e];if(s)for(const a of Array.from(s))a(r&&JSON.parse(r))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,r,s)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:r,newValue:s}),!0)})},II)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,r){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(r)}_removeListener(e,r){this.listeners[e]&&(this.listeners[e].delete(r),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,r){await super._set(e,r),this.localCache[e]=JSON.stringify(r)}async _get(e){const r=await super._get(e);return this.localCache[e]=JSON.stringify(r),r}async _remove(e){await super._remove(e),delete this.localCache[e]}}yv.type="LOCAL";const kA=yv;/**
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
 */class RI extends _v{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,r){}_removeListener(e,r){}}RI.type="SESSION";/**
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
 */function PI(t){return Promise.all(t.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(r){return{fulfilled:!1,reason:r}}}))}/**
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
 */class yl{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const r=this.receivers.find(a=>a.isListeningto(e));if(r)return r;const s=new yl(e);return this.receivers.push(s),s}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const r=e,{eventId:s,eventType:a,data:u}=r.data,c=this.handlersMap[a];if(!(c!=null&&c.size))return;r.ports[0].postMessage({status:"ack",eventId:s,eventType:a});const f=Array.from(c).map(async g=>g(r.origin,u)),p=await PI(f);r.ports[0].postMessage({status:"done",eventId:s,eventType:a,response:p})}_subscribe(e,r){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(r)}_unsubscribe(e,r){this.handlersMap[e]&&r&&this.handlersMap[e].delete(r),(!r||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}yl.receivers=[];/**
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
 */function AI(t="",e=10){let r="";for(let s=0;s<e;s++)r+=Math.floor(Math.random()*10);return t+r}/**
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
 */class xI{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,r,s=50){const a=typeof MessageChannel<"u"?new MessageChannel:null;if(!a)throw new Error("connection_unavailable");let u,c;return new Promise((f,p)=>{const g=AI("",20);a.port1.start();const y=setTimeout(()=>{p(new Error("unsupported_event"))},s);c={messageChannel:a,onMessage(v){const w=v;if(w.data.eventId===g)switch(w.data.status){case"ack":clearTimeout(y),u=setTimeout(()=>{p(new Error("timeout"))},3e3);break;case"done":clearTimeout(u),f(w.data.response);break;default:clearTimeout(y),clearTimeout(u),p(new Error("invalid_response"));break}}},this.handlers.add(c),a.port1.addEventListener("message",c.onMessage),this.target.postMessage({eventType:e,eventId:g,data:r},[a.port2])}).finally(()=>{c&&this.removeMessageHandler(c)})}}/**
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
 */function Lg(){return window}/**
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
 */function vv(){return typeof Lg().WorkerGlobalScope<"u"&&typeof Lg().importScripts=="function"}async function OI(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function MI(){var t;return((t=navigator==null?void 0:navigator.serviceWorker)===null||t===void 0?void 0:t.controller)||null}function bI(){return vv()?self:null}/**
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
 */const wv="firebaseLocalStorageDb",DI=1,qa="firebaseLocalStorage",kv="fbase_key";class io{constructor(e){this.request=e}toPromise(){return new Promise((e,r)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{r(this.request.error)})})}}function vl(t,e){return t.transaction([qa],e?"readwrite":"readonly").objectStore(qa)}function LI(){const t=indexedDB.deleteDatabase(wv);return new io(t).toPromise()}function _d(){const t=indexedDB.open(wv,DI);return new Promise((e,r)=>{t.addEventListener("error",()=>{r(t.error)}),t.addEventListener("upgradeneeded",()=>{const s=t.result;try{s.createObjectStore(qa,{keyPath:kv})}catch(a){r(a)}}),t.addEventListener("success",async()=>{const s=t.result;s.objectStoreNames.contains(qa)?e(s):(s.close(),await LI(),e(await _d()))})})}async function Fg(t,e,r){const s=vl(t,!0).put({[kv]:e,value:r});return new io(s).toPromise()}async function FI(t,e){const r=vl(t,!1).get(e),s=await new io(r).toPromise();return s===void 0?null:s.value}function Ug(t,e){const r=vl(t,!0).delete(e);return new io(r).toPromise()}const UI=800,zI=3;class Ev{constructor(){this.type="LOCAL",this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.db?this.db:(this.db=await _d(),this.db)}async _withRetries(e){let r=0;for(;;)try{const s=await this._openDb();return await e(s)}catch(s){if(r++>zI)throw s;this.db&&(this.db.close(),this.db=void 0)}}async initializeServiceWorkerMessaging(){return vv()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=yl._getInstance(bI()),this.receiver._subscribe("keyChanged",async(e,r)=>({keyProcessed:(await this._poll()).includes(r.key)})),this.receiver._subscribe("ping",async(e,r)=>["keyChanged"])}async initializeSender(){var e,r;if(this.activeServiceWorker=await OI(),!this.activeServiceWorker)return;this.sender=new xI(this.activeServiceWorker);const s=await this.sender._send("ping",{},800);s&&!((e=s[0])===null||e===void 0)&&e.fulfilled&&!((r=s[0])===null||r===void 0)&&r.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||MI()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{if(!indexedDB)return!1;const e=await _d();return await Fg(e,$a,"1"),await Ug(e,$a),!0}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,r){return this._withPendingWrite(async()=>(await this._withRetries(s=>Fg(s,e,r)),this.localCache[e]=r,this.notifyServiceWorker(e)))}async _get(e){const r=await this._withRetries(s=>FI(s,e));return this.localCache[e]=r,r}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(r=>Ug(r,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){const e=await this._withRetries(a=>{const u=vl(a,!1).getAll();return new io(u).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];const r=[],s=new Set;if(e.length!==0)for(const{fbase_key:a,value:u}of e)s.add(a),JSON.stringify(this.localCache[a])!==JSON.stringify(u)&&(this.notifyListeners(a,u),r.push(a));for(const a of Object.keys(this.localCache))this.localCache[a]&&!s.has(a)&&(this.notifyListeners(a,null),r.push(a));return r}notifyListeners(e,r){this.localCache[e]=r;const s=this.listeners[e];if(s)for(const a of Array.from(s))a(r)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),UI)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,r){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(r)}_removeListener(e,r){this.listeners[e]&&(this.listeners[e].delete(r),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}}Ev.type="LOCAL";const EA=Ev;new no(3e4,6e4);/**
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
 */new no(2e3,1e4);/**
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
 */new no(3e4,6e4);/**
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
 */new no(5e3,15e3);var zg="@firebase/auth",Bg="1.10.8";/**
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
 */class BI{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)===null||e===void 0?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const r=this.auth.onIdTokenChanged(s=>{e((s==null?void 0:s.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,r),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const r=this.internalListeners.get(e);r&&(this.internalListeners.delete(e),r(),this.updateProactiveRefresh())}assertAuthConfigured(){ce(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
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
 */function VI(t){switch(t){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function jI(t){tn(new vt("auth",(e,{options:r})=>{const s=e.getProvider("app").getImmediate(),a=e.getProvider("heartbeat"),u=e.getProvider("app-check-internal"),{apiKey:c,authDomain:f}=s.options;ce(c&&!c.includes(":"),"invalid-api-key",{appName:s.name});const p={apiKey:c,authDomain:f,clientPlatform:t,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:mv(t)},g=new CI(s,a,u,p);return SI(g,r),g},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,r,s)=>{e.getProvider("auth-internal").initialize()})),tn(new vt("auth-internal",e=>{const r=gv(e.getProvider("auth").getImmediate());return(s=>new BI(s))(r)},"PRIVATE").setInstantiationMode("EXPLICIT")),yt(zg,Bg,VI(t)),yt(zg,Bg,"esm2017")}/**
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
 */const HI=300;lw("authIdTokenMaxAge");jI("Browser");const Cv="@firebase/installations",vh="0.6.18";/**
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
 */const Sv=1e4,Tv=`w:${vh}`,Iv="FIS_v2",WI="https://firebaseinstallations.googleapis.com/v1",$I=3600*1e3,qI="installations",KI="Installations";/**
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
 */const GI={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"not-registered":"Firebase Installation is not registered.","installation-not-found":"Firebase Installation not found.","request-failed":'{$requestName} request failed with error "{$serverCode} {$serverStatus}: {$serverMessage}"',"app-offline":"Could not process request. Application offline.","delete-pending-registration":"Can't delete installation while there is a pending registration request."},Lr=new Br(qI,KI,GI);function Nv(t){return t instanceof Pn&&t.code.includes("request-failed")}/**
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
 */function Rv({projectId:t}){return`${WI}/projects/${t}/installations`}function Pv(t){return{token:t.token,requestStatus:2,expiresIn:YI(t.expiresIn),creationTime:Date.now()}}async function Av(t,e){const s=(await e.json()).error;return Lr.create("request-failed",{requestName:t,serverCode:s.code,serverMessage:s.message,serverStatus:s.status})}function xv({apiKey:t}){return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t})}function QI(t,{refreshToken:e}){const r=xv(t);return r.append("Authorization",XI(e)),r}async function Ov(t){const e=await t();return e.status>=500&&e.status<600?t():e}function YI(t){return Number(t.replace("s","000"))}function XI(t){return`${Iv} ${t}`}/**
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
 */async function JI({appConfig:t,heartbeatServiceProvider:e},{fid:r}){const s=Rv(t),a=xv(t),u=e.getImmediate({optional:!0});if(u){const g=await u.getHeartbeatsHeader();g&&a.append("x-firebase-client",g)}const c={fid:r,authVersion:Iv,appId:t.appId,sdkVersion:Tv},f={method:"POST",headers:a,body:JSON.stringify(c)},p=await Ov(()=>fetch(s,f));if(p.ok){const g=await p.json();return{fid:g.fid||r,registrationStatus:2,refreshToken:g.refreshToken,authToken:Pv(g.authToken)}}else throw await Av("Create Installation",p)}/**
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
 */function Mv(t){return new Promise(e=>{setTimeout(e,t)})}/**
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
 */function ZI(t){return btoa(String.fromCharCode(...t)).replace(/\+/g,"-").replace(/\//g,"_")}/**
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
 */const eN=/^[cdef][\w-]{21}$/,yd="";function tN(){try{const t=new Uint8Array(17);(self.crypto||self.msCrypto).getRandomValues(t),t[0]=112+t[0]%16;const r=nN(t);return eN.test(r)?r:yd}catch{return yd}}function nN(t){return ZI(t).substr(0,22)}/**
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
 */function wl(t){return`${t.appName}!${t.appId}`}/**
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
 */const bv=new Map;function Dv(t,e){const r=wl(t);Lv(r,e),rN(r,e)}function Lv(t,e){const r=bv.get(t);if(r)for(const s of r)s(e)}function rN(t,e){const r=iN();r&&r.postMessage({key:t,fid:e}),sN()}let Nr=null;function iN(){return!Nr&&"BroadcastChannel"in self&&(Nr=new BroadcastChannel("[Firebase] FID Change"),Nr.onmessage=t=>{Lv(t.data.key,t.data.fid)}),Nr}function sN(){bv.size===0&&Nr&&(Nr.close(),Nr=null)}/**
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
 */const oN="firebase-installations-database",aN=1,Fr="firebase-installations-store";let Fc=null;function wh(){return Fc||(Fc=Qa(oN,aN,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(Fr)}}})),Fc}async function Ka(t,e){const r=wl(t),a=(await wh()).transaction(Fr,"readwrite"),u=a.objectStore(Fr),c=await u.get(r);return await u.put(e,r),await a.done,(!c||c.fid!==e.fid)&&Dv(t,e.fid),e}async function Fv(t){const e=wl(t),s=(await wh()).transaction(Fr,"readwrite");await s.objectStore(Fr).delete(e),await s.done}async function kl(t,e){const r=wl(t),a=(await wh()).transaction(Fr,"readwrite"),u=a.objectStore(Fr),c=await u.get(r),f=e(c);return f===void 0?await u.delete(r):await u.put(f,r),await a.done,f&&(!c||c.fid!==f.fid)&&Dv(t,f.fid),f}/**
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
 */async function kh(t){let e;const r=await kl(t.appConfig,s=>{const a=lN(s),u=uN(t,a);return e=u.registrationPromise,u.installationEntry});return r.fid===yd?{installationEntry:await e}:{installationEntry:r,registrationPromise:e}}function lN(t){const e=t||{fid:tN(),registrationStatus:0};return Uv(e)}function uN(t,e){if(e.registrationStatus===0){if(!navigator.onLine){const a=Promise.reject(Lr.create("app-offline"));return{installationEntry:e,registrationPromise:a}}const r={fid:e.fid,registrationStatus:1,registrationTime:Date.now()},s=cN(t,r);return{installationEntry:r,registrationPromise:s}}else return e.registrationStatus===1?{installationEntry:e,registrationPromise:dN(t)}:{installationEntry:e}}async function cN(t,e){try{const r=await JI(t,e);return Ka(t.appConfig,r)}catch(r){throw Nv(r)&&r.customData.serverCode===409?await Fv(t.appConfig):await Ka(t.appConfig,{fid:e.fid,registrationStatus:0}),r}}async function dN(t){let e=await Vg(t.appConfig);for(;e.registrationStatus===1;)await Mv(100),e=await Vg(t.appConfig);if(e.registrationStatus===0){const{installationEntry:r,registrationPromise:s}=await kh(t);return s||r}return e}function Vg(t){return kl(t,e=>{if(!e)throw Lr.create("installation-not-found");return Uv(e)})}function Uv(t){return hN(t)?{fid:t.fid,registrationStatus:0}:t}function hN(t){return t.registrationStatus===1&&t.registrationTime+Sv<Date.now()}/**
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
 */async function fN({appConfig:t,heartbeatServiceProvider:e},r){const s=pN(t,r),a=QI(t,r),u=e.getImmediate({optional:!0});if(u){const g=await u.getHeartbeatsHeader();g&&a.append("x-firebase-client",g)}const c={installation:{sdkVersion:Tv,appId:t.appId}},f={method:"POST",headers:a,body:JSON.stringify(c)},p=await Ov(()=>fetch(s,f));if(p.ok){const g=await p.json();return Pv(g)}else throw await Av("Generate Auth Token",p)}function pN(t,{fid:e}){return`${Rv(t)}/${e}/authTokens:generate`}/**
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
 */async function Eh(t,e=!1){let r;const s=await kl(t.appConfig,u=>{if(!zv(u))throw Lr.create("not-registered");const c=u.authToken;if(!e&&_N(c))return u;if(c.requestStatus===1)return r=mN(t,e),u;{if(!navigator.onLine)throw Lr.create("app-offline");const f=vN(u);return r=gN(t,f),f}});return r?await r:s.authToken}async function mN(t,e){let r=await jg(t.appConfig);for(;r.authToken.requestStatus===1;)await Mv(100),r=await jg(t.appConfig);const s=r.authToken;return s.requestStatus===0?Eh(t,e):s}function jg(t){return kl(t,e=>{if(!zv(e))throw Lr.create("not-registered");const r=e.authToken;return wN(r)?Object.assign(Object.assign({},e),{authToken:{requestStatus:0}}):e})}async function gN(t,e){try{const r=await fN(t,e),s=Object.assign(Object.assign({},e),{authToken:r});return await Ka(t.appConfig,s),r}catch(r){if(Nv(r)&&(r.customData.serverCode===401||r.customData.serverCode===404))await Fv(t.appConfig);else{const s=Object.assign(Object.assign({},e),{authToken:{requestStatus:0}});await Ka(t.appConfig,s)}throw r}}function zv(t){return t!==void 0&&t.registrationStatus===2}function _N(t){return t.requestStatus===2&&!yN(t)}function yN(t){const e=Date.now();return e<t.creationTime||t.creationTime+t.expiresIn<e+$I}function vN(t){const e={requestStatus:1,requestTime:Date.now()};return Object.assign(Object.assign({},t),{authToken:e})}function wN(t){return t.requestStatus===1&&t.requestTime+Sv<Date.now()}/**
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
 */async function kN(t){const e=t,{installationEntry:r,registrationPromise:s}=await kh(e);return s?s.catch(console.error):Eh(e).catch(console.error),r.fid}/**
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
 */async function EN(t,e=!1){const r=t;return await CN(r),(await Eh(r,e)).token}async function CN(t){const{registrationPromise:e}=await kh(t);e&&await e}/**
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
 */function SN(t){if(!t||!t.options)throw Uc("App Configuration");if(!t.name)throw Uc("App Name");const e=["projectId","apiKey","appId"];for(const r of e)if(!t.options[r])throw Uc(r);return{appName:t.name,projectId:t.options.projectId,apiKey:t.options.apiKey,appId:t.options.appId}}function Uc(t){return Lr.create("missing-app-config-values",{valueName:t})}/**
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
 */const Bv="installations",TN="installations-internal",IN=t=>{const e=t.getProvider("app").getImmediate(),r=SN(e),s=Ni(e,"heartbeat");return{app:e,appConfig:r,heartbeatServiceProvider:s,_delete:()=>Promise.resolve()}},NN=t=>{const e=t.getProvider("app").getImmediate(),r=Ni(e,Bv).getImmediate();return{getId:()=>kN(r),getToken:a=>EN(r,a)}};function RN(){tn(new vt(Bv,IN,"PUBLIC")),tn(new vt(TN,NN,"PRIVATE"))}RN();yt(Cv,vh);yt(Cv,vh,"esm2017");/**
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
 */const PN="/firebase-messaging-sw.js",AN="/firebase-cloud-messaging-push-scope",Vv="BDOU99-h67HcA6JeFXHbSNMu7e2yNNu3RzoMj8TM4W88jITfq7ZmPvIM1Iv-4_l2LxQcYwhqby2xGpWwzjfAnG4",xN="https://fcmregistrations.googleapis.com/v1",jv="google.c.a.c_id",ON="google.c.a.c_l",MN="google.c.a.ts",bN="google.c.a.e",Hg=1e4;var Wg;(function(t){t[t.DATA_MESSAGE=1]="DATA_MESSAGE",t[t.DISPLAY_NOTIFICATION=3]="DISPLAY_NOTIFICATION"})(Wg||(Wg={}));/**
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
 */var Hs;(function(t){t.PUSH_RECEIVED="push-received",t.NOTIFICATION_CLICKED="notification-clicked"})(Hs||(Hs={}));/**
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
 */function Cn(t){const e=new Uint8Array(t);return btoa(String.fromCharCode(...e)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_")}function DN(t){const e="=".repeat((4-t.length%4)%4),r=(t+e).replace(/\-/g,"+").replace(/_/g,"/"),s=atob(r),a=new Uint8Array(s.length);for(let u=0;u<s.length;++u)a[u]=s.charCodeAt(u);return a}/**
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
 */const zc="fcm_token_details_db",LN=5,$g="fcm_token_object_Store";async function FN(t){if("databases"in indexedDB&&!(await indexedDB.databases()).map(u=>u.name).includes(zc))return null;let e=null;return(await Qa(zc,LN,{upgrade:async(s,a,u,c)=>{var f;if(a<2||!s.objectStoreNames.contains($g))return;const p=c.objectStore($g),g=await p.index("fcmSenderId").get(t);if(await p.clear(),!!g){if(a===2){const y=g;if(!y.auth||!y.p256dh||!y.endpoint)return;e={token:y.fcmToken,createTime:(f=y.createTime)!==null&&f!==void 0?f:Date.now(),subscriptionOptions:{auth:y.auth,p256dh:y.p256dh,endpoint:y.endpoint,swScope:y.swScope,vapidKey:typeof y.vapidKey=="string"?y.vapidKey:Cn(y.vapidKey)}}}else if(a===3){const y=g;e={token:y.fcmToken,createTime:y.createTime,subscriptionOptions:{auth:Cn(y.auth),p256dh:Cn(y.p256dh),endpoint:y.endpoint,swScope:y.swScope,vapidKey:Cn(y.vapidKey)}}}else if(a===4){const y=g;e={token:y.fcmToken,createTime:y.createTime,subscriptionOptions:{auth:Cn(y.auth),p256dh:Cn(y.p256dh),endpoint:y.endpoint,swScope:y.swScope,vapidKey:Cn(y.vapidKey)}}}}}})).close(),await Cc(zc),await Cc("fcm_vapid_details_db"),await Cc("undefined"),UN(e)?e:null}function UN(t){if(!t||!t.subscriptionOptions)return!1;const{subscriptionOptions:e}=t;return typeof t.createTime=="number"&&t.createTime>0&&typeof t.token=="string"&&t.token.length>0&&typeof e.auth=="string"&&e.auth.length>0&&typeof e.p256dh=="string"&&e.p256dh.length>0&&typeof e.endpoint=="string"&&e.endpoint.length>0&&typeof e.swScope=="string"&&e.swScope.length>0&&typeof e.vapidKey=="string"&&e.vapidKey.length>0}/**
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
 */const zN="firebase-messaging-database",BN=1,Ur="firebase-messaging-store";let Bc=null;function Ch(){return Bc||(Bc=Qa(zN,BN,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(Ur)}}})),Bc}async function Hv(t){const e=Th(t),s=await(await Ch()).transaction(Ur).objectStore(Ur).get(e);if(s)return s;{const a=await FN(t.appConfig.senderId);if(a)return await Sh(t,a),a}}async function Sh(t,e){const r=Th(t),a=(await Ch()).transaction(Ur,"readwrite");return await a.objectStore(Ur).put(e,r),await a.done,e}async function VN(t){const e=Th(t),s=(await Ch()).transaction(Ur,"readwrite");await s.objectStore(Ur).delete(e),await s.done}function Th({appConfig:t}){return t.appId}/**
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
 */const jN={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"only-available-in-window":"This method is available in a Window context.","only-available-in-sw":"This method is available in a service worker context.","permission-default":"The notification permission was not granted and dismissed instead.","permission-blocked":"The notification permission was not granted and blocked instead.","unsupported-browser":"This browser doesn't support the API's required to use the Firebase SDK.","indexed-db-unsupported":"This browser doesn't support indexedDb.open() (ex. Safari iFrame, Firefox Private Browsing, etc)","failed-service-worker-registration":"We are unable to register the default service worker. {$browserErrorMessage}","token-subscribe-failed":"A problem occurred while subscribing the user to FCM: {$errorInfo}","token-subscribe-no-token":"FCM returned no token when subscribing the user to push.","token-unsubscribe-failed":"A problem occurred while unsubscribing the user from FCM: {$errorInfo}","token-update-failed":"A problem occurred while updating the user from FCM: {$errorInfo}","token-update-no-token":"FCM returned no token when updating the user to push.","use-sw-after-get-token":"The useServiceWorker() method may only be called once and must be called before calling getToken() to ensure your service worker is used.","invalid-sw-registration":"The input to useServiceWorker() must be a ServiceWorkerRegistration.","invalid-bg-handler":"The input to setBackgroundMessageHandler() must be a function.","invalid-vapid-key":"The public VAPID key must be a string.","use-vapid-key-after-get-token":"The usePublicVapidKey() method may only be called once and must be called before calling getToken() to ensure your VAPID key is used."},it=new Br("messaging","Messaging",jN);/**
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
 */async function HN(t,e){const r=await Nh(t),s=$v(e),a={method:"POST",headers:r,body:JSON.stringify(s)};let u;try{u=await(await fetch(Ih(t.appConfig),a)).json()}catch(c){throw it.create("token-subscribe-failed",{errorInfo:c==null?void 0:c.toString()})}if(u.error){const c=u.error.message;throw it.create("token-subscribe-failed",{errorInfo:c})}if(!u.token)throw it.create("token-subscribe-no-token");return u.token}async function WN(t,e){const r=await Nh(t),s=$v(e.subscriptionOptions),a={method:"PATCH",headers:r,body:JSON.stringify(s)};let u;try{u=await(await fetch(`${Ih(t.appConfig)}/${e.token}`,a)).json()}catch(c){throw it.create("token-update-failed",{errorInfo:c==null?void 0:c.toString()})}if(u.error){const c=u.error.message;throw it.create("token-update-failed",{errorInfo:c})}if(!u.token)throw it.create("token-update-no-token");return u.token}async function Wv(t,e){const s={method:"DELETE",headers:await Nh(t)};try{const u=await(await fetch(`${Ih(t.appConfig)}/${e}`,s)).json();if(u.error){const c=u.error.message;throw it.create("token-unsubscribe-failed",{errorInfo:c})}}catch(a){throw it.create("token-unsubscribe-failed",{errorInfo:a==null?void 0:a.toString()})}}function Ih({projectId:t}){return`${xN}/projects/${t}/registrations`}async function Nh({appConfig:t,installations:e}){const r=await e.getToken();return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t.apiKey,"x-goog-firebase-installations-auth":`FIS ${r}`})}function $v({p256dh:t,auth:e,endpoint:r,vapidKey:s}){const a={web:{endpoint:r,auth:e,p256dh:t}};return s!==Vv&&(a.web.applicationPubKey=s),a}/**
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
 */const $N=10080*60*1e3;async function qN(t){const e=await QN(t.swRegistration,t.vapidKey),r={vapidKey:t.vapidKey,swScope:t.swRegistration.scope,endpoint:e.endpoint,auth:Cn(e.getKey("auth")),p256dh:Cn(e.getKey("p256dh"))},s=await Hv(t.firebaseDependencies);if(s){if(YN(s.subscriptionOptions,r))return Date.now()>=s.createTime+$N?GN(t,{token:s.token,createTime:Date.now(),subscriptionOptions:r}):s.token;try{await Wv(t.firebaseDependencies,s.token)}catch(a){console.warn(a)}return qg(t.firebaseDependencies,r)}else return qg(t.firebaseDependencies,r)}async function KN(t){const e=await Hv(t.firebaseDependencies);e&&(await Wv(t.firebaseDependencies,e.token),await VN(t.firebaseDependencies));const r=await t.swRegistration.pushManager.getSubscription();return r?r.unsubscribe():!0}async function GN(t,e){try{const r=await WN(t.firebaseDependencies,e),s=Object.assign(Object.assign({},e),{token:r,createTime:Date.now()});return await Sh(t.firebaseDependencies,s),r}catch(r){throw r}}async function qg(t,e){const s={token:await HN(t,e),createTime:Date.now(),subscriptionOptions:e};return await Sh(t,s),s.token}async function QN(t,e){const r=await t.pushManager.getSubscription();return r||t.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:DN(e)})}function YN(t,e){const r=e.vapidKey===t.vapidKey,s=e.endpoint===t.endpoint,a=e.auth===t.auth,u=e.p256dh===t.p256dh;return r&&s&&a&&u}/**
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
 */function Kg(t){const e={from:t.from,collapseKey:t.collapse_key,messageId:t.fcmMessageId};return XN(e,t),JN(e,t),ZN(e,t),e}function XN(t,e){if(!e.notification)return;t.notification={};const r=e.notification.title;r&&(t.notification.title=r);const s=e.notification.body;s&&(t.notification.body=s);const a=e.notification.image;a&&(t.notification.image=a);const u=e.notification.icon;u&&(t.notification.icon=u)}function JN(t,e){e.data&&(t.data=e.data)}function ZN(t,e){var r,s,a,u,c;if(!e.fcmOptions&&!(!((r=e.notification)===null||r===void 0)&&r.click_action))return;t.fcmOptions={};const f=(a=(s=e.fcmOptions)===null||s===void 0?void 0:s.link)!==null&&a!==void 0?a:(u=e.notification)===null||u===void 0?void 0:u.click_action;f&&(t.fcmOptions.link=f);const p=(c=e.fcmOptions)===null||c===void 0?void 0:c.analytics_label;p&&(t.fcmOptions.analyticsLabel=p)}/**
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
 */function eR(t){return typeof t=="object"&&!!t&&jv in t}/**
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
 */function tR(t){if(!t||!t.options)throw Vc("App Configuration Object");if(!t.name)throw Vc("App Name");const e=["projectId","apiKey","appId","messagingSenderId"],{options:r}=t;for(const s of e)if(!r[s])throw Vc(s);return{appName:t.name,projectId:r.projectId,apiKey:r.apiKey,appId:r.appId,senderId:r.messagingSenderId}}function Vc(t){return it.create("missing-app-config-values",{valueName:t})}/**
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
 */class nR{constructor(e,r,s){this.deliveryMetricsExportedToBigQueryEnabled=!1,this.onBackgroundMessageHandler=null,this.onMessageHandler=null,this.logEvents=[],this.isLogServiceStarted=!1;const a=tR(e);this.firebaseDependencies={app:e,appConfig:a,installations:r,analyticsProvider:s}}_delete(){return Promise.resolve()}}/**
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
 */async function qv(t){try{t.swRegistration=await navigator.serviceWorker.register(PN,{scope:AN}),t.swRegistration.update().catch(()=>{}),await rR(t.swRegistration)}catch(e){throw it.create("failed-service-worker-registration",{browserErrorMessage:e==null?void 0:e.message})}}async function rR(t){return new Promise((e,r)=>{const s=setTimeout(()=>r(new Error(`Service worker not registered after ${Hg} ms`)),Hg),a=t.installing||t.waiting;t.active?(clearTimeout(s),e()):a?a.onstatechange=u=>{var c;((c=u.target)===null||c===void 0?void 0:c.state)==="activated"&&(a.onstatechange=null,clearTimeout(s),e())}:(clearTimeout(s),r(new Error("No incoming service worker found.")))})}/**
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
 */async function iR(t,e){if(!e&&!t.swRegistration&&await qv(t),!(!e&&t.swRegistration)){if(!(e instanceof ServiceWorkerRegistration))throw it.create("invalid-sw-registration");t.swRegistration=e}}/**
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
 */async function sR(t,e){e?t.vapidKey=e:t.vapidKey||(t.vapidKey=Vv)}/**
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
 */async function Kv(t,e){if(!navigator)throw it.create("only-available-in-window");if(Notification.permission==="default"&&await Notification.requestPermission(),Notification.permission!=="granted")throw it.create("permission-blocked");return await sR(t,e==null?void 0:e.vapidKey),await iR(t,e==null?void 0:e.serviceWorkerRegistration),qN(t)}/**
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
 */async function oR(t,e,r){const s=aR(e);(await t.firebaseDependencies.analyticsProvider.get()).logEvent(s,{message_id:r[jv],message_name:r[ON],message_time:r[MN],message_device_time:Math.floor(Date.now()/1e3)})}function aR(t){switch(t){case Hs.NOTIFICATION_CLICKED:return"notification_open";case Hs.PUSH_RECEIVED:return"notification_foreground";default:throw new Error}}/**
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
 */async function lR(t,e){const r=e.data;if(!r.isFirebaseMessaging)return;t.onMessageHandler&&r.messageType===Hs.PUSH_RECEIVED&&(typeof t.onMessageHandler=="function"?t.onMessageHandler(Kg(r)):t.onMessageHandler.next(Kg(r)));const s=r.data;eR(s)&&s[bN]==="1"&&await oR(t,r.messageType,s)}const Gg="@firebase/messaging",Qg="0.12.22";/**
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
 */const uR=t=>{const e=new nR(t.getProvider("app").getImmediate(),t.getProvider("installations-internal").getImmediate(),t.getProvider("analytics-internal"));return navigator.serviceWorker.addEventListener("message",r=>lR(e,r)),e},cR=t=>{const e=t.getProvider("messaging").getImmediate();return{getToken:s=>Kv(e,s)}};function dR(){tn(new vt("messaging",uR,"PUBLIC")),tn(new vt("messaging-internal",cR,"PRIVATE")),yt(Gg,Qg),yt(Gg,Qg,"esm2017")}/**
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
 */async function hR(){try{await u_()}catch{return!1}return typeof window<"u"&&l_()&&mw()&&"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window&&"fetch"in window&&ServiceWorkerRegistration.prototype.hasOwnProperty("showNotification")&&PushSubscription.prototype.hasOwnProperty("getKey")}/**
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
 */async function fR(t){if(!navigator)throw it.create("only-available-in-window");return t.swRegistration||await qv(t),KN(t)}/**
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
 */function CA(t=Id()){return hR().then(e=>{if(!e)throw it.create("unsupported-browser")},e=>{throw it.create("indexed-db-unsupported")}),Ni(ge(t),"messaging").getImmediate()}async function SA(t,e){return t=ge(t),Kv(t,e)}function TA(t){return t=ge(t),fR(t)}dR();export{SP as $,IR as A,xR as B,DR as C,XR as D,tP as E,iP as F,rP as G,sP as H,oP as I,aP as J,lP as K,uP as L,cP as M,dP as N,hP as O,fP as P,pP as Q,mP as R,gP as S,_P as T,yP as U,vP as V,wP as W,kP as X,CP as Y,EP as Z,TP as _,NR as a,kk as a$,IP as a0,NP as a1,RP as a2,PP as a3,AP as a4,OP as a5,xP as a6,MP as a7,bP as a8,DP as a9,oA as aA,aA as aB,lA as aC,uA as aD,cA as aE,dA as aF,hA as aG,fA as aH,pA as aI,mA as aJ,gA as aK,kA as aL,X0 as aM,pR as aN,CR as aO,TA as aP,L2 as aQ,gS as aR,Yg as aS,ER as aT,CA as aU,TR as aV,SA as aW,_S as aX,yS as aY,vR as aZ,EA as a_,LP as aa,FP as ab,UP as ac,zP as ad,BP as ae,VP as af,jP as ag,HP as ah,gR as ai,_R as aj,WP as ak,$P as al,qP as am,KP as an,QP as ao,GP as ap,XP as aq,YP as ar,JP as as,ZP as at,eA as au,tA as av,nA as aw,rA as ax,iA as ay,sA as az,RR as b,yA as b0,hR as b1,mR as b2,kR as b3,V2 as b4,wA as b5,xy as b6,x2 as b7,_A as b8,gi as b9,Ay as ba,SR as bb,O2 as bc,SS as bd,lh as be,vA as bf,D2 as bg,wR as bh,PR as c,AR as d,OR as e,MR as f,bR as g,LR as h,FR as i,UR as j,zR as k,BR as l,VR as m,jR as n,WR as o,HR as p,$R as q,qR as r,KR as s,GR as t,QR as u,YR as v,JR as w,ZR as x,eP as y,nP as z};
