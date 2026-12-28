/*!
 * p5.book v1.1.0
 * PDF book generator addon for p5.js 2.x
 * MIT License — https://github.com/munusshih/p5.book
 * (c) Munus Shih
 */
(()=>{var Ui=Object.create;var Ln=Object.defineProperty;var Ii=Object.getOwnPropertyDescriptor;var Fi=Object.getOwnPropertyNames;var Ai=Object.getPrototypeOf,Ti=Object.prototype.hasOwnProperty;var T=(t,e)=>()=>(e||t((e={exports:{}}).exports,e),e.exports);var Di=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of Fi(e))!Ti.call(t,i)&&i!==n&&Ln(t,i,{get:()=>e[i],enumerable:!(r=Ii(e,i))||r.enumerable});return t};var nn=(t,e,n)=>(n=t!=null?Ui(Ai(t)):{},Di(e||!t||!t.__esModule?Ln(n,"default",{value:t,enumerable:!0}):n,t));var er=T((Ws,Ze)=>{(function(){"use strict";function t(o,s){var u=o.x-s.x,l=o.y-s.y;return u*u+l*l}function e(o,s,u){var l=s.x,d=s.y,c=u.x-l,f=u.y-d;if(c!==0||f!==0){var g=((o.x-l)*c+(o.y-d)*f)/(c*c+f*f);g>1?(l=u.x,d=u.y):g>0&&(l+=c*g,d+=f*g)}return c=o.x-l,f=o.y-d,c*c+f*f}function n(o,s){for(var u=o[0],l=[u],d,c=1,f=o.length;c<f;c++)d=o[c],t(d,u)>s&&(l.push(d),u=d);return u!==d&&l.push(d),l}function r(o,s,u,l,d){for(var c=l,f,g=s+1;g<u;g++){var h=e(o[g],o[s],o[u]);h>c&&(f=g,c=h)}c>l&&(f-s>1&&r(o,s,f,l,d),d.push(o[f]),u-f>1&&r(o,f,u,l,d))}function i(o,s){var u=o.length-1,l=[o[0]];return r(o,0,u,s,l),l.push(o[u]),l}function a(o,s,u){if(o.length<=2)return o;var l=s!==void 0?s*s:1;return o=u?o:n(o,l),o=i(o,l),o}typeof define=="function"&&define.amd?define(function(){return a}):typeof Ze<"u"?(Ze.exports=a,Ze.exports.default=a):typeof self<"u"?self.simplify=a:window.simplify=a})()});var Je=T(ie=>{"use strict";Object.defineProperty(ie,"__esModule",{value:!0});ie.clone=on;ie.curry=ca;ie.debounce=ga;ie.equals=ir;ie.generic=ha;ie.isArray=tr;ie.isDate=da;ie.isEmptyObject=fa;ie.isFunction=ua;ie.isObject=nr;ie.isString=la;ie.overwrite=rr;ie.throttle=pa;function ye(t){"@babel/helpers - typeof";return ye=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},ye(t)}function tr(t){return t!=null&&toString.call(t).slice(8,-1)==="Array"}function nr(t){return t!=null&&toString.call(t).slice(8,-1)==="Object"}function la(t){return t!=null&&toString.call(t).slice(8,-1)==="String"}function ua(t){return t!=null&&toString.call(t).slice(8,-1)==="Function"}function da(t){return t!=null&&toString.call(t).slice(8,-1)==="Date"}function fa(t){for(var e in t)if(t.hasOwnProperty(e))return!1;return!0}function ca(t){for(var e=arguments.length,n=new Array(e>1?e-1:0),r=1;r<e;r++)n[r-1]=arguments[r];return function(){for(var i=arguments.length,a=new Array(i),o=0;o<i;o++)a[o]=arguments[o];var s=n.concat(a);return t.apply(this,s)}}function ha(t){return function(){for(var e=arguments.length,n=new Array(e),r=0;r<e;r++)n[r]=arguments[r];return Function.call.apply(t,n)}}function rr(t,e,n){return e&&(n=n||Object.keys(e),n.forEach(function(r){t[r]&&ye(t[r])==="object"&&e[r]&&ye(e[r])==="object"?rr(t[r],e[r]):t[r]=e[r]})),t}function on(t){if(!t||ye(t)!=="object")return t;var e=t;if(tr(t))e=t.slice().map(on);else if(nr(t)&&"isPrototypeOf"in t){e={};for(var n=0,r=Object.keys(t);n<r.length;n++){var i=r[n];e[i]=on(t[i])}}return e}function pa(t,e){var n,r,i,a,o=0,s=function(){o=new Date,i=null,a=t.apply(n,r)};return function(){var u=new Date,l=e-(u-o);if(n=this,l<=0){clearTimeout(i),i=null,o=u;for(var d=arguments.length,c=new Array(d),f=0;f<d;f++)c[f]=arguments[f];a=t.apply(n,c)}else i||(i=setTimeout(s,l));return a}}function ga(t,e,n){var r,i;return function(){for(var a=arguments.length,o=new Array(a),s=0;s<a;s++)o[s]=arguments[s];var u=this,l=function(){r=null,n||(i=t.apply(u,o))},d=n&&!r;return clearTimeout(r),r=setTimeout(l,e),d&&(i=t.apply(u,o)),i}}function ir(t,e,n){if(t===e||t==null&&e==null)return!0;if(t==null&&e!=null||t!=null&&e==null)return!1;if(n=n||(ye(t)==="object"?Object.keys(t):[]),!n.length)return t===e;for(var r=!0,i=0,a=n.length,o;r&&i<a;i++)o=n[i],t[o]&&ye(t[o])==="object"&&e[o]&&ye(e[o])==="object"?r=r&&ir(t[o],e[o]):r=r&&t[o]===e[o];return r}});var ar=T(Ke=>{"use strict";Object.defineProperty(Ke,"__esModule",{value:!0});Ke.default=void 0;var $s=Ke.default={decodeHTML:function(e){var n=String(e).replace(/&quot;/g,'"').replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");return n.replace(/&#([\d]+);/g,function(r,i){return String.fromCodePoint(parseInt(i,10))})},encodeHTML:function(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")},getLength:function(e){return String(e).replace(/[^\x00-\xff]/g,"11").length},format:function(e,n){return e.replace(/\$\{([\w.]+)\}/g,function(r,i){for(var a=i.split("."),o=n,s;o!=null&&(s=a.shift());)o=o[s];return o??""})},pad:function(e,n,r){return e=String(e),e.length>n?e.slice(e.length-n):new Array(n-e.length+1).join(r||"0")+e},hashcode:function(e){if(!e)return 0;for(var n=0,r=0,i=e.length;r<i;r++)n=34359738367&n*31+e.charCodeAt(r);return n}}});var lr=T(et=>{"use strict";Object.defineProperty(et,"__esModule",{value:!0});et.default=void 0;function Le(t){"@babel/helpers - typeof";return Le=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},Le(t)}function ma(t,e){if(!(t instanceof e))throw new TypeError("Cannot call a class as a function")}function or(t,e){for(var n=0;n<e.length;n++){var r=e[n];r.enumerable=r.enumerable||!1,r.configurable=!0,"value"in r&&(r.writable=!0),Object.defineProperty(t,ba(r.key),r)}}function va(t,e,n){return e&&or(t.prototype,e),n&&or(t,n),Object.defineProperty(t,"prototype",{writable:!1}),t}function ba(t){var e=ya(t,"string");return Le(e)=="symbol"?e:e+""}function ya(t,e){if(Le(t)!="object"||!t)return t;var n=t[Symbol.toPrimitive];if(n!==void 0){var r=n.call(t,e||"default");if(Le(r)!="object")return r;throw new TypeError("@@toPrimitive must return a primitive value.")}return(e==="string"?String:Number)(t)}function sr(t,e){return e.forEach(function(n){var r=n[0];t[r]=Object.assign(t[r]||{},n[1])}),t}var Hs=et.default=(function(){function t(e,n){ma(this,t),this.store=sr({},e),this.setLanguage(n||typeof navigator<"u"&&navigator.language&&navigator.language.toLowerCase()||"en-us")}return va(t,[{key:"setLanguage",value:function(n){return this.store[n]||(n="en-us"),this.lang=this.store[this.language=n],this}},{key:"addLanguage",value:function(n,r){return sr(this.store,[[n,r]]),this}},{key:"get",value:function(n){for(var r=n.split("."),i=this.lang,a;i!=null&&(a=r.shift());)i=i[a];return i??""}}])})()});var ur=T(tt=>{"use strict";Object.defineProperty(tt,"__esModule",{value:!0});tt.default=void 0;var xa=_a(lr());function _a(t){return t&&t.__esModule?t:{default:t}}var wa={10001:"\u8D85\u51FA\u8BFB\u53D6\u8303\u56F4\uFF1A${0}, ${1}",10002:"\u8D85\u51FA\u5199\u5165\u8303\u56F4\uFF1A${0}, ${1}",10003:"\u672A\u77E5\u6570\u636E\u7C7B\u578B\uFF1A${0}, ${1}",10004:"\u4E0D\u652F\u6301svg\u89E3\u6790",10101:"\u9519\u8BEF\u7684ttf\u6587\u4EF6",10102:"\u9519\u8BEF\u7684woff\u6587\u4EF6",10103:"\u9519\u8BEF\u7684svg\u6587\u4EF6",10104:"\u8BFB\u53D6ttf\u6587\u4EF6\u9519\u8BEF",10105:"\u8BFB\u53D6woff\u6587\u4EF6\u9519\u8BEF",10106:"\u8BFB\u53D6svg\u6587\u4EF6\u9519\u8BEF",10107:"\u5199\u5165ttf\u6587\u4EF6\u9519\u8BEF",10108:"\u5199\u5165woff\u6587\u4EF6\u9519\u8BEF",10109:"\u5199\u5165svg\u6587\u4EF6\u9519\u8BEF",10112:"\u5199\u5165svg symbol \u9519\u8BEF",10110:"\u8BFB\u53D6eot\u6587\u4EF6\u9519\u8BEF",10111:"\u8BFB\u53D6eot\u5B57\u4F53\u9519\u8BEF",10200:"\u91CD\u590D\u7684unicode\u4EE3\u7801\u70B9\uFF0C\u5B57\u5F62\u5E8F\u53F7\uFF1A${0}",10201:"ttf\u5B57\u5F62\u8F6E\u5ED3\u6570\u636E\u4E3A\u7A7A",10202:"\u4E0D\u652F\u6301\u6807\u5FD7\u4F4D\uFF1AARGS_ARE_XY_VALUES",10203:"\u672A\u627E\u5230\u8868\uFF1A${0}",10204:"\u8BFB\u53D6ttf\u8868\u9519\u8BEF",10205:"\u672A\u627E\u5230\u89E3\u538B\u51FD\u6570",10301:"\u9519\u8BEF\u7684otf\u6587\u4EF6",10302:"\u8BFB\u53D6otf\u8868\u9519\u8BEF",10303:"otf\u5B57\u5F62\u8F6E\u5ED3\u6570\u636E\u4E3A\u7A7A"},Sa={10001:"Reading index out of range: ${0}, ${1}",10002:"Writing index out of range: ${0}, ${1}",10003:"Unknown datatype: ${0}, ${1}",10004:"No svg parser",10101:"ttf file damaged",10102:"woff file damaged",10103:"svg file damaged",10104:"Read ttf error",10105:"Read woff error",10106:"Read svg error",10107:"Write ttf error",10108:"Write woff error",10109:"Write svg error",10112:"Write svg symbol error",10110:"Read eot error",10111:"Write eot error",10200:"Repeat unicode, glyph index: ${0}",10201:"ttf `glyph` data is empty",10202:"Not support compound glyph flag: ARGS_ARE_XY_VALUES",10203:"No ttf table: ${0}",10204:"Read ttf table data error",10205:"No zip deflate function",10301:"otf file damaged",10302:"Read otf table error",10303:"otf `glyph` data is empty"},Ys=tt.default=new xa.default([["zh-cn",wa],["en-us",Sa]],typeof window<"u"?window.language:"en-us")});var it=T(rt=>{"use strict";Object.defineProperty(rt,"__esModule",{value:!0});rt.default=void 0;var Ma=dr(ar()),ka=dr(ur());function dr(t){return t&&t.__esModule?t:{default:t}}function nt(t){"@babel/helpers - typeof";return nt=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},nt(t)}var js=rt.default={raise:function(e){var n,r;nt(e)==="object"?(n=e.number||0,r=e.data):n=e;for(var i=ka.default.lang[n],a=arguments.length,o=new Array(a>1?a-1:0),s=1;s<a;s++)o[s-1]=arguments[s];if(o.length>0){var u=nt(o[0])==="object"?o[0]:o;i=Ma.default.format(i,u)}var l=new Error(i);throw l.number=n,r&&(l.data=r),l}}});var cr=T(ot=>{"use strict";Object.defineProperty(ot,"__esModule",{value:!0});ot.default=void 0;var Ea=Je(),at=Pa(it());function Pa(t){return t&&t.__esModule?t:{default:t}}function qe(t){"@babel/helpers - typeof";return qe=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},qe(t)}function Ca(t,e){if(!(t instanceof e))throw new TypeError("Cannot call a class as a function")}function fr(t,e){for(var n=0;n<e.length;n++){var r=e[n];r.enumerable=r.enumerable||!1,r.configurable=!0,"value"in r&&(r.writable=!0),Object.defineProperty(t,Ia(r.key),r)}}function Ua(t,e,n){return e&&fr(t.prototype,e),n&&fr(t,n),Object.defineProperty(t,"prototype",{writable:!1}),t}function Ia(t){var e=Fa(t,"string");return qe(e)=="symbol"?e:e+""}function Fa(t,e){if(qe(t)!="object"||!t)return t;var n=t[Symbol.toPrimitive];if(n!==void 0){var r=n.call(t,e||"default");if(qe(r)!="object")return r;throw new TypeError("@@toPrimitive must return a primitive value.")}return(e==="string"?String:Number)(t)}if(typeof ArrayBuffer>"u"||typeof DataView>"u")throw new Error("not support ArrayBuffer and DataView");var sn={Int8:1,Int16:2,Int32:4,Uint8:1,Uint16:2,Uint32:4,Float32:4,Float64:8},ln=(function(){function t(e,n,r,i){Ca(this,t);var a=e.byteLength||e.length;this.offset=n||0,this.length=r||a-this.offset,this.littleEndian=i||!1,this.view=new DataView(e,this.offset,this.length)}return Ua(t,[{key:"write",value:function(n,r,i,a){if(i===void 0&&(i=this.offset),a===void 0&&(a=this.littleEndian),sn[n]===void 0)return this["write"+n](r,i,a);var o=sn[n];return this.offset=i+o,this.view["set"+n](i,r,a),this}},{key:"writeBytes",value:function(n,r,i){r=r||n.byteLength||n.length;var a;if(!r)return this;i===void 0&&(i=this.offset),(r<0||i+r>this.length)&&at.default.raise(10002,this.length,i+r);var o=this.littleEndian;if(n instanceof ArrayBuffer){var s=new DataView(n,0,r);for(a=0;a<r;++a)this.view.setUint8(i+a,s.getUint8(a,o),o)}else for(a=0;a<r;++a)this.view.setUint8(i+a,n[a],o);return this.offset=i+r,this}},{key:"writeEmpty",value:function(n,r){n<0&&at.default.raise(10002,this.length,n),r===void 0&&(r=this.offset);for(var i=this.littleEndian,a=0;a<n;++a)this.view.setUint8(r+a,0,i);return this.offset=r+n,this}},{key:"writeString",value:function(){var n=arguments.length>0&&arguments[0]!==void 0?arguments[0]:"",r=arguments.length>1?arguments[1]:void 0,i=arguments.length>2?arguments[2]:void 0;i===void 0&&(i=this.offset),r=r||n.replace(/[^\x00-\xff]/g,"11").length,(r<0||i+r>this.length)&&at.default.raise(10002,this.length,i+r),this.seek(i);for(var a=0,o=n.length,s;a<o;++a)s=n.charCodeAt(a)||0,s>127?this.writeUint16(s):this.writeUint8(s);return this.offset=i+r,this}},{key:"writeChar",value:function(n,r){return this.writeString(n,r)}},{key:"writeFixed",value:function(n,r){return r===void 0&&(r=this.offset),this.writeInt32(Math.round(n*65536),r),this}},{key:"writeLongDateTime",value:function(n,r){r===void 0&&(r=this.offset);var i=-20775456e5;typeof n>"u"?n=i:typeof n.getTime=="function"?n=n.getTime():/^\d+$/.test(n)?n=+n:n=Date.parse(n);var a=Math.round((n-i)/1e3);return this.writeUint32(0,r),this.writeUint32(a,r+4),this}},{key:"seek",value:function(n){return n===void 0&&(this.offset=0),(n<0||n>this.length)&&at.default.raise(10002,this.length,n),this._offset=this.offset,this.offset=n,this}},{key:"head",value:function(){return this.offset=this._offset||0,this}},{key:"getBuffer",value:function(){return this.view.buffer}},{key:"dispose",value:function(){delete this.view}}])})();Object.keys(sn).forEach(function(t){ln.prototype["write"+t]=(0,Ea.curry)(ln.prototype.write,t)});var Zs=ot.default=ln});var xe=T(lt=>{"use strict";Object.defineProperty(lt,"__esModule",{value:!0});lt.default=void 0;var st={Int8:1,Uint8:2,Int16:3,Uint16:4,Int32:5,Uint32:6,Fixed:7,FUnit:8,F2Dot14:11,LongDateTime:12,Char:13,String:14,Bytes:15,Uint24:20},hr={};Object.keys(st).forEach(function(t){hr[st[t]]=t});st.names=hr;var Ks=lt.default=st});var J=T(dt=>{"use strict";function ze(t){"@babel/helpers - typeof";return ze=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},ze(t)}Object.defineProperty(dt,"__esModule",{value:!0});dt.default=void 0;var z=yr(xe()),ut=yr(it());function yr(t){return t&&t.__esModule?t:{default:t}}function pr(t,e){for(var n=0;n<e.length;n++){var r=e[n];r.enumerable=r.enumerable||!1,r.configurable=!0,"value"in r&&(r.writable=!0),Object.defineProperty(t,Ta(r.key),r)}}function Aa(t,e,n){return e&&pr(t.prototype,e),n&&pr(t,n),Object.defineProperty(t,"prototype",{writable:!1}),t}function Ta(t){var e=Da(t,"string");return ze(e)=="symbol"?e:e+""}function Da(t,e){if(ze(t)!="object"||!t)return t;var n=t[Symbol.toPrimitive];if(n!==void 0){var r=n.call(t,e||"default");if(ze(r)!="object")return r;throw new TypeError("@@toPrimitive must return a primitive value.")}return(e==="string"?String:Number)(t)}function Ra(t,e){if(!(t instanceof e))throw new TypeError("Cannot call a class as a function")}function gr(t){var e=this.offset;e!==void 0&&t.seek(e);var n=this;return this.struct.forEach(function(r){var i=r[0],a=r[1],o=null;switch(a){case z.default.Int8:case z.default.Uint8:case z.default.Int16:case z.default.Uint16:case z.default.Int32:case z.default.Uint32:o=z.default.names[a],n[i]=t.read(o);break;case z.default.Fixed:n[i]=t.readFixed();break;case z.default.LongDateTime:n[i]=t.readLongDateTime();break;case z.default.Bytes:n[i]=t.readBytes(t.offset,r[2]||0);break;case z.default.Char:n[i]=t.readChar();break;case z.default.String:n[i]=t.readString(t.offset,r[2]||0);break;default:ut.default.raise(10003,i,a)}}),this.valueOf()}function mr(t,e){var n=e[this.name];return n||ut.default.raise(10203,this.name),this.struct.forEach(function(r){var i=r[0],a=r[1],o=null;switch(a){case z.default.Int8:case z.default.Uint8:case z.default.Int16:case z.default.Uint16:case z.default.Int32:case z.default.Uint32:o=z.default.names[a],t.write(o,n[i]);break;case z.default.Fixed:t.writeFixed(n[i]);break;case z.default.LongDateTime:t.writeLongDateTime(n[i]);break;case z.default.Bytes:t.writeBytes(n[i],r[2]||0);break;case z.default.Char:t.writeChar(n[i]);break;case z.default.String:t.writeString(n[i],r[2]||0);break;default:ut.default.raise(10003,i,a)}}),t}function vr(){var t=0;return this.struct.forEach(function(e){var n=e[1];switch(n){case z.default.Int8:case z.default.Uint8:t+=1;break;case z.default.Int16:case z.default.Uint16:t+=2;break;case z.default.Int32:case z.default.Uint32:case z.default.Fixed:t+=4;break;case z.default.LongDateTime:t+=8;break;case z.default.Bytes:t+=e[2]||0;break;case z.default.Char:t+=1;break;case z.default.String:t+=e[2]||0;break;default:ut.default.raise(10003,name,n)}}),t}function br(){var t={},e=this;return this.struct.forEach(function(n){t[n[0]]=e[n[0]]}),t}var tl=dt.default={read:gr,write:mr,size:vr,valueOf:br,create:function(e,n,r){var i=Aa(function a(o){Ra(this,a),this.name=e,this.struct=n,this.offset=o});return i.prototype.read=gr,i.prototype.write=mr,i.prototype.size=vr,i.prototype.valueOf=br,Object.assign(i.prototype,r),i}}});var xr=T(ft=>{"use strict";Object.defineProperty(ft,"__esModule",{value:!0});ft.default=void 0;var Oa=La(J());function La(t){return t&&t.__esModule?t:{default:t}}var rl=ft.default=Oa.default.create("directory",[],{read:function(e,n){for(var r={},i=n.numTables,a=this.offset,o=a,s=i*16;o<s;o+=16){var u=e.readString(o,4).trim();r[u]={name:u,checkSum:e.readUint32(o+4),offset:e.readUint32(o+8),length:e.readUint32(o+12)}}return r},write:function(e,n){for(var r=n.support.tables,i=0,a=r.length;i<a;i++)e.writeString((r[i].name+"    ").slice(0,4)),e.writeUint32(r[i].checkSum),e.writeUint32(r[i].offset),e.writeUint32(r[i].length);return e},size:function(e){return e.numTables*16}})});var wr=T(ct=>{"use strict";Object.defineProperty(ct,"__esModule",{value:!0});ct.default=void 0;var qa=_r(J()),ee=_r(xe());function _r(t){return t&&t.__esModule?t:{default:t}}var al=ct.default=qa.default.create("head",[["version",ee.default.Fixed],["fontRevision",ee.default.Fixed],["checkSumAdjustment",ee.default.Uint32],["magickNumber",ee.default.Uint32],["flags",ee.default.Uint16],["unitsPerEm",ee.default.Uint16],["created",ee.default.LongDateTime],["modified",ee.default.LongDateTime],["xMin",ee.default.Int16],["yMin",ee.default.Int16],["xMax",ee.default.Int16],["yMax",ee.default.Int16],["macStyle",ee.default.Uint16],["lowestRecPPEM",ee.default.Uint16],["fontDirectionHint",ee.default.Int16],["indexToLocFormat",ee.default.Int16],["glyphDataFormat",ee.default.Int16]])});var kr=T(ht=>{"use strict";Object.defineProperty(ht,"__esModule",{value:!0});ht.default=void 0;var Sr=Mr(J()),ae=Mr(xe());function Mr(t){return t&&t.__esModule?t:{default:t}}var sl=ht.default=Sr.default.create("maxp",[["version",ae.default.Fixed],["numGlyphs",ae.default.Uint16],["maxPoints",ae.default.Uint16],["maxContours",ae.default.Uint16],["maxCompositePoints",ae.default.Uint16],["maxCompositeContours",ae.default.Uint16],["maxZones",ae.default.Uint16],["maxTwilightPoints",ae.default.Uint16],["maxStorage",ae.default.Uint16],["maxFunctionDefs",ae.default.Uint16],["maxInstructionDefs",ae.default.Uint16],["maxStackElements",ae.default.Uint16],["maxSizeOfInstructions",ae.default.Uint16],["maxComponentElements",ae.default.Uint16],["maxComponentDepth",ae.default.Int16]],{write:function(e,n){return Sr.default.write.call(this,e,n.support),e},size:function(){return 32}})});var Pr=T(pt=>{"use strict";Object.defineProperty(pt,"__esModule",{value:!0});pt.default=void 0;var za=Er(J()),un=Er(xe());function Er(t){return t&&t.__esModule?t:{default:t}}var ul=pt.default=za.default.create("loca",[],{read:function(e,n){var r=this.offset,i=n.head.indexToLocFormat,a=un.default.names[i===0?un.default.Uint16:un.default.Uint32],o=i===0?2:4,s=i===0?2:1,u=[];e.seek(r);for(var l=n.maxp.numGlyphs,d=0;d<l;++d)u.push(e.read(a,r,!1)*s),r+=o;return u},write:function(e,n){for(var r=n.support.glyf,i=n.support.glyf.offset||0,a=n.head.indexToLocFormat,o=a===0?.5:1,s=n.glyf.length,u=0;u<s;++u)a?e.writeUint32(i):e.writeUint16(i),i+=r[u].size*o;return a?e.writeUint32(i):e.writeUint16(i),e},size:function(e){var n=e.glyf.length+1;return e.head.indexToLocFormat?n*4:n*2}})});var Cr=T(dn=>{"use strict";Object.defineProperty(dn,"__esModule",{value:!0});dn.default=Ba;function Ba(t,e){var n={},r=t.find(function(S){return S.format===0}),i=t.find(function(S){return S.platformID===3&&S.encodingID===10&&S.format===12}),a=t.find(function(S){return S.platformID===3&&S.encodingID===1&&S.format===4}),o=t.find(function(S){return S.platformID===3&&S.encodingID===3&&S.format===2}),s=t.find(function(S){return S.platformID===0&&S.encodingID===5&&S.format===14});if(r)for(var u=0,l=r.glyphIdArray.length;u<l;u++)r.glyphIdArray[u]&&(n[u]=r.glyphIdArray[u]);if(s)for(var d=0,c=s.groups.length;d<c;d++){var f=s.groups[d],g=f.unicode,h=f.glyphId;g&&(n[g]=h)}if(i)for(var p=0,v=i.nGroups;p<v;p++)for(var b=i.groups[p],m=b.startId,P=b.start,y=b.end;P<=y;)n[P++]=m++;else if(a){for(var w=a.segCountX2/2,k=(a.glyphIdArrayOffset-a.idRangeOffsetOffset)/2,M=0;M<w;++M)for(var U=a.startCode[M],I=a.endCode[M];U<=I;++U)if(a.idRangeOffset[M]===0)n[U]=(U+a.idDelta[M])%65536;else{var E=M+a.idRangeOffset[M]/2+(U-a.startCode[M])-k,D=a.glyphIdArray[E];D!==0?n[U]=(D+a.idDelta[M])%65536:n[U]=0}delete n[65535]}else if(o){for(var X=o.subHeadKeys,L=o.subHeads,H=o.glyphs,C=e.maxp.numGlyphs,B=0,W=0;W<256;W++)if(X[W]===0)W>=o.maxPos||W<L[0].firstCode||W>=L[0].firstCode+L[0].entryCount||L[0].idRangeOffset+(W-L[0].firstCode)>=H.length?B=0:(B=H[L[0].idRangeOffset+(W-L[0].firstCode)])!==0&&(B=B+L[0].idDelta),B!==0&&B<C&&(n[W]=B);else for(var Y=X[W],K=0,x=L[Y].entryCount;K<x;K++)if(L[Y].idRangeOffset+K>=H.length?B=0:(B=H[L[Y].idRangeOffset+K])!==0&&(B=B+L[Y].idDelta),B!==0&&B<C){var _=(W<<8|K+L[Y].firstCode)%65535;n[_]=B}}return n}});var Ur=T(fn=>{"use strict";Object.defineProperty(fn,"__esModule",{value:!0});fn.default=Ga;var Wa=Na(Cr());function Na(t){return t&&t.__esModule?t:{default:t}}function $a(t,e,n,r){var i,a,o,s=r+n.offset,u;if(n.format=t.readUint16(s),n.format===0){var l=n;for(l.length=t.readUint16(),l.language=t.readUint16(),o=[],i=0,a=l.length-6;i<a;i++)o.push(t.readUint8());l.glyphIdArray=o}else if(n.format===2){var d=n;d.length=t.readUint16(),d.language=t.readUint16();for(var c=[],f=0,g=-1,h=0,p=256;h<p;h++)c[h]=t.readUint16()/8,c[h]>f&&(f=c[h],g=h);var v=[];for(i=0;i<=f;i++)v[i]={firstCode:t.readUint16(),entryCount:t.readUint16(),idDelta:t.readUint16(),idRangeOffset:(t.readUint16()-(f-i)*8-2)/2};u=(s+d.length-t.offset)/2;var b=[];for(i=0;i<u;i++)b[i]=t.readUint16();d.subHeadKeys=c,d.maxPos=g,d.subHeads=v,d.glyphs=b}else if(n.format===4){var m=n;m.length=t.readUint16(),m.language=t.readUint16(),m.segCountX2=t.readUint16(),m.searchRange=t.readUint16(),m.entrySelector=t.readUint16(),m.rangeShift=t.readUint16();var P=m.segCountX2/2,y=[];for(i=0;i<P;++i)y.push(t.readUint16());m.endCode=y,m.reservedPad=t.readUint16();var w=[];for(i=0;i<P;++i)w.push(t.readUint16());m.startCode=w;var k=[];for(i=0;i<P;++i)k.push(t.readUint16());m.idDelta=k,m.idRangeOffsetOffset=t.offset;var M=[];for(i=0;i<P;++i)M.push(t.readUint16());for(m.idRangeOffset=M,u=(m.length-(t.offset-s))/2,m.glyphIdArrayOffset=t.offset,o=[],i=0;i<u;++i)o.push(t.readUint16());m.glyphIdArray=o}else if(n.format===6){var U=n;U.length=t.readUint16(),U.language=t.readUint16(),U.firstCode=t.readUint16(),U.entryCount=t.readUint16(),U.glyphIdArrayOffset=t.offset;var I=[],E=U.entryCount;for(i=0;i<E;++i)I.push(t.readUint16());U.glyphIdArray=I}else if(n.format===12){var D=n;D.reserved=t.readUint16(),D.length=t.readUint32(),D.language=t.readUint32(),D.nGroups=t.readUint32();var X=[],L=D.nGroups;for(i=0;i<L;++i){var H={};H.start=t.readUint32(),H.end=t.readUint32(),H.startId=t.readUint32(),X.push(H)}D.groups=X}else if(n.format===14){var C=n;C.length=t.readUint32();for(var B=t.readUint32(),W=[],Y=t.offset,K=0;K<B;K++){var x=t.readUint24(Y),_=t.readUint32(Y+3),S=t.readUint32(Y+7);if(Y+=11,_)for(var O=t.readUint32(s+_),q=0;q<O;q++){var A=t.readUint24(),G=t.readUint8();W.push({start:A,end:A+G,varSelector:x})}if(S)for(var Q=t.readUint32(s+S),N=0;N<Q;N++){var V=t.readUint24(),Z=t.readUint16();W.push({unicode:V,glyphId:Z,varSelector:x})}}C.groups=W}else console.warn("not support cmap format:"+n.format)}function Ga(t,e){var n={},r=this.offset;t.seek(r),n.version=t.readUint16();for(var i=n.numberSubtables=t.readUint16(),a=n.tables=[],o=t.offset,s=0,u=i;s<u;s++){var l={};l.platformID=t.readUint16(o),l.encodingID=t.readUint16(o+2),l.offset=t.readUint32(o+4),$a(t,e,l,r),a.push(l),o+=8}var d=(0,Wa.default)(a,e);return d}});var Ir=T(cn=>{"use strict";Object.defineProperty(cn,"__esModule",{value:!0});cn.default=Va;function Ha(t,e){t.writeUint16(0),t.writeUint16(262),t.writeUint16(0);for(var n=-1,r;r=e.shift();){for(;++n<r[0];)t.writeUint8(0);t.writeUint8(r[1]),n=r[0]}for(;++n<256;)t.writeUint8(0);return t}function Xa(t,e){t.writeUint16(4),t.writeUint16(24+e.length*8),t.writeUint16(0);var n=e.length+1,r=Math.floor(Math.log(n)/Math.LN2),i=2*Math.pow(2,r);t.writeUint16(n*2),t.writeUint16(i),t.writeUint16(r),t.writeUint16(2*n-i),e.forEach(function(s){t.writeUint16(s.end)}),t.writeUint16(65535),t.writeUint16(0),e.forEach(function(s){t.writeUint16(s.start)}),t.writeUint16(65535),e.forEach(function(s){t.writeUint16(s.delta)}),t.writeUint16(1);for(var a=0,o=e.length;a<o;a++)t.writeUint16(0);return t.writeUint16(0),t}function Ya(t,e){return t.writeUint16(12),t.writeUint16(0),t.writeUint32(16+e.length*12),t.writeUint32(0),t.writeUint32(e.length),e.forEach(function(n){t.writeUint32(n.start),t.writeUint32(n.end),t.writeUint32(n.startId)}),t}function gt(t,e,n,r){return t.writeUint16(e),t.writeUint16(n),t.writeUint32(r),t}function Va(t,e){var n=e.support.cmap.hasGLyphsOver2Bytes;t.writeUint16(0),t.writeUint16(n?4:3);var r=4+(n?32:24),i=e.support.cmap.format4Size,a=e.support.cmap.format0Size;return gt(t,0,3,r),gt(t,1,0,r+i),gt(t,3,1,r),n&&gt(t,3,10,r+i+a),Xa(t,e.support.cmap.format4Segments),Ha(t,e.support.cmap.format0Segments),n&&Ya(t,e.support.cmap.format12Segments),t}});var Tr=T(hn=>{"use strict";Object.defineProperty(hn,"__esModule",{value:!0});hn.default=Qa;function Fr(t){return t>32767?t-65536:t<-32767?t+65536:t}function Ar(t,e){var n=null,r=[],i={};return t.forEach(function(a){(e===void 0||a.unicode<=e)&&((n===null||a.unicode!==n.unicode+1||a.id!==n.id+1)&&(n!==null?(i.end=n.unicode,r.push(i),i={start:a.unicode,startId:a.id,delta:Fr(a.id-a.unicode)}):(i.start=a.unicode,i.startId=a.id,i.delta=Fr(a.id-a.unicode))),n=a)}),n!==null&&(i.end=n.unicode,r.push(i)),r}function ja(t){var e=[];return t.forEach(function(n){n.unicode!==void 0&&n.unicode<256&&e.push([n.unicode,n.id])}),e.sort(function(n,r){return n[0]-r[0]}),e}function Qa(t){t.support.cmap={};var e=[];t.glyf.forEach(function(o,s){var u=o.unicode;typeof o.unicode=="number"&&(u=[o.unicode]),u&&u.length&&u.forEach(function(l){e.push({unicode:l,id:l!==65535?s:0})})}),e=e.sort(function(o,s){return o.unicode-s.unicode}),t.support.cmap.unicodes=e;var n=e;t.support.cmap.format4Segments=Ar(n,65535),t.support.cmap.format4Size=24+t.support.cmap.format4Segments.length*8,t.support.cmap.format0Segments=ja(e),t.support.cmap.format0Size=262;var r=n.some(function(o){return o.unicode>65535});if(r){t.support.cmap.hasGLyphsOver2Bytes=r;var i=e;t.support.cmap.format12Segments=Ar(i),t.support.cmap.format12Size=16+t.support.cmap.format12Segments.length*12}var a=4+(r?32:24)+t.support.cmap.format0Size+t.support.cmap.format4Size+(r?t.support.cmap.format12Size:0);return a}});var Dr=T(vt=>{"use strict";Object.defineProperty(vt,"__esModule",{value:!0});vt.default=void 0;var Za=mt(J()),Ja=mt(Ur()),Ka=mt(Ir()),eo=mt(Tr());function mt(t){return t&&t.__esModule?t:{default:t}}var gl=vt.default=Za.default.create("cmap",[],{write:Ka.default,read:Ja.default,size:eo.default})});var pn=T(bt=>{"use strict";Object.defineProperty(bt,"__esModule",{value:!0});bt.default=void 0;var vl=bt.default={ONCURVE:1,XSHORT:2,YSHORT:4,REPEAT:8,XSAME:16,YSAME:32,Reserved1:64,Reserved2:128}});var gn=T(yt=>{"use strict";Object.defineProperty(yt,"__esModule",{value:!0});yt.default=void 0;var yl=yt.default={ARG_1_AND_2_ARE_WORDS:1,ARGS_ARE_XY_VALUES:2,ROUND_XY_TO_GRID:4,WE_HAVE_A_SCALE:8,RESERVED:16,MORE_COMPONENTS:32,WE_HAVE_AN_X_AND_Y_SCALE:64,WE_HAVE_A_TWO_BY_TWO:128,WE_HAVE_INSTRUCTIONS:256,USE_MY_METRICS:512,OVERLAP_COMPOUND:1024,SCALED_COMPONENT_OFFSET:2048,UNSCALED_COMPONENT_OFFSET:4096}});var Lr=T(mn=>{"use strict";Object.defineProperty(mn,"__esModule",{value:!0});mn.default=io;var _e=Rr(pn()),pe=Rr(gn());function Rr(t){return t&&t.__esModule?t:{default:t}}var Or=5e3,to=2e4;function no(t,e){var n=t.offset,r=e.endPtsOfContours[e.endPtsOfContours.length-1]+1;if(r>to)return console.warn("error read glyf coordinates:"+n),e;var i,a,o=[],s;for(i=0;i<r;)if(s=t.readUint8(),o.push(s),i++,s&_e.default.REPEAT&&i<r)for(var u=t.readUint8(),l=0;l<u;l++)o.push(s),i++;var d=[],c=[],f=0,g;for(i=0,a=o.length;i<a;++i)g=0,s=o[i],s&_e.default.XSHORT?(g=t.readUint8(),g=s&_e.default.XSAME?g:-1*g):s&_e.default.XSAME?g=0:g=t.readInt16(),f+=g,c[i]=f,d[i]={x:f,y:0},s&_e.default.ONCURVE&&(d[i].onCurve=!0);var h=[],p=0,v;for(i=0,a=o.length;i<a;i++)v=0,s=o[i],s&_e.default.YSHORT?(v=t.readUint8(),v=s&_e.default.YSAME?v:-1*v):s&_e.default.YSAME?v=0:v=t.readInt16(),p+=v,h[i]=p,d[i]&&(d[i].y=p);if(d.length){var b=e.endPtsOfContours,m=[];for(m.push(d.slice(0,b[0]+1)),i=1,a=b.length;i<a;i++)m.push(d.slice(b[i-1]+1,b[i]+1));e.contours=m}return e}function ro(t,e){e.compound=!0,e.glyfs=[];var n,r;do{n=t.readUint16(),r={},r.flags=n,r.glyphIndex=t.readUint16();var i=0,a=0,o=16384,s=16384,u=0,l=0;pe.default.ARG_1_AND_2_ARE_WORDS&n?(i=t.readInt16(),a=t.readInt16()):(i=t.readInt8(),a=t.readInt8()),pe.default.ROUND_XY_TO_GRID&n&&(i=Math.round(i),a=Math.round(a)),pe.default.WE_HAVE_A_SCALE&n?(o=t.readInt16(),s=o):pe.default.WE_HAVE_AN_X_AND_Y_SCALE&n?(o=t.readInt16(),s=t.readInt16()):pe.default.WE_HAVE_A_TWO_BY_TWO&n&&(o=t.readInt16(),u=t.readInt16(),l=t.readInt16(),s=t.readInt16()),pe.default.ARGS_ARE_XY_VALUES&n?(r.useMyMetrics=!!n&pe.default.USE_MY_METRICS,r.overlapCompound=!!n&pe.default.OVERLAP_COMPOUND,r.transform={a:Math.round(1e4*o/16384)/1e4,b:Math.round(1e4*u/16384)/1e4,c:Math.round(1e4*l/16384)/1e4,d:Math.round(1e4*s/16384)/1e4,e:i,f:a}):(r.points=[i,a],r.transform={a:Math.round(1e4*o/16384)/1e4,b:Math.round(1e4*u/16384)/1e4,c:Math.round(1e4*l/16384)/1e4,d:Math.round(1e4*s/16384)/1e4,e:0,f:0}),e.glyfs.push(r)}while(pe.default.MORE_COMPONENTS&n);if(pe.default.WE_HAVE_INSTRUCTIONS&n){var d=t.readUint16();if(d<Or){for(var c=[],f=0;f<d;++f)c.push(t.readUint8());e.instructions=c}else console.warn(d)}return e}function io(t,e,n){n!=null&&t.seek(n);var r={},i,a,o,s=t.readInt16();if(r.xMin=t.readInt16(),r.yMin=t.readInt16(),r.xMax=t.readInt16(),r.yMax=t.readInt16(),s>=0){if(r.endPtsOfContours=[],s>0)for(i=0;i<s;i++)r.endPtsOfContours.push(t.readUint16());else delete r.xMin,delete r.yMin,delete r.xMax,delete r.yMax;if(a=t.readUint16(),a)if(a<Or){for(o=[],i=0;i<a;++i)o.push(t.readUint8());r.instructions=o}else console.warn(a);no(t,r),delete r.endPtsOfContours}else ro(t,r);return r}});var qr=T(vn=>{"use strict";Object.defineProperty(vn,"__esModule",{value:!0});vn.default=oo;var de=ao(gn());function ao(t){return t&&t.__esModule?t:{default:t}}function oo(t,e){var n=e.writeOptions?e.writeOptions.hinting:!1,r=e.writeOptions?e.writeOptions.writeZeroContoursGlyfData:!1;return e.glyf.forEach(function(i,a){if(!(!i.compound&&!r&&(!i.contours||!i.contours.length))){t.writeInt16(i.compound?-1:(i.contours||[]).length),t.writeInt16(i.xMin),t.writeInt16(i.yMin),t.writeInt16(i.xMax),t.writeInt16(i.yMax);var o,s,u;if(i.compound)for(o=0,s=i.glyfs.length;o<s;o++){var l=i.glyfs[o];u=l.points?0:de.default.ARGS_ARE_XY_VALUES+de.default.ROUND_XY_TO_GRID,o<s-1&&(u+=de.default.MORE_COMPONENTS),u+=l.useMyMetrics?de.default.USE_MY_METRICS:0,u+=l.overlapCompound?de.default.OVERLAP_COMPOUND:0;var d=l.transform,c=d.a,f=d.b,g=d.c,h=d.d,p=l.points?l.points[0]:d.e,v=l.points?l.points[1]:d.f;(p<0||p>127||v<0||v>127)&&(u+=de.default.ARG_1_AND_2_ARE_WORDS),f||g?u+=de.default.WE_HAVE_A_TWO_BY_TWO:(c!==1||h!==1)&&c===h?u+=de.default.WE_HAVE_A_SCALE:(c!==1||h!==1)&&(u+=de.default.WE_HAVE_AN_X_AND_Y_SCALE),t.writeUint16(u),t.writeUint16(l.glyphIndex),de.default.ARG_1_AND_2_ARE_WORDS&u?(t.writeInt16(p),t.writeInt16(v)):(t.writeUint8(p),t.writeUint8(v)),de.default.WE_HAVE_A_SCALE&u?t.writeInt16(Math.round(c*16384)):de.default.WE_HAVE_AN_X_AND_Y_SCALE&u?(t.writeInt16(Math.round(c*16384)),t.writeInt16(Math.round(h*16384))):de.default.WE_HAVE_A_TWO_BY_TWO&u&&(t.writeInt16(Math.round(c*16384)),t.writeInt16(Math.round(f*16384)),t.writeInt16(Math.round(g*16384)),t.writeInt16(Math.round(h*16384)))}else{var b=-1;if((i.contours||[]).forEach(function(k){b+=k.length,t.writeUint16(b)}),n&&i.instructions){var m=i.instructions;for(t.writeUint16(m.length),o=0,s=m.length;o<s;o++)t.writeUint8(m[o])}else t.writeUint16(0);for(u=e.support.glyf[a].flags||[],o=0,s=u.length;o<s;o++)t.writeUint8(u[o]);var P=e.support.glyf[a].xCoord||[];for(o=0,s=P.length;o<s;o++)0<=P[o]&&P[o]<=255?t.writeUint8(P[o]):t.writeInt16(P[o]);var y=e.support.glyf[a].yCoord||[];for(o=0,s=y.length;o<s;o++)0<=y[o]&&y[o]<=255?t.writeUint8(y[o]):t.writeInt16(y[o])}var w=e.support.glyf[a].glyfSize;w%4&&t.writeEmpty(4-w%4)}}),t}});var zr=T(bn=>{"use strict";Object.defineProperty(bn,"__esModule",{value:!0});bn.default=co;var ce=so(pn());function so(t){return t&&t.__esModule?t:{default:t}}function lo(t,e,n,r){if(!r&&(!t.contours||!t.contours.length))return 0;var i=12+(t.contours||[]).length*2+(e.flags||[]).length;return(e.xCoord||[]).forEach(function(a){i+=0<=a&&a<=255?1:2}),(e.yCoord||[]).forEach(function(a){i+=0<=a&&a<=255?1:2}),i+(n&&t.instructions?t.instructions.length:0)}function uo(t,e){var n=10,r;return t.glyfs.forEach(function(i){r=i.transform,n+=4,r.e<0||r.e>127||r.f<0||r.f>127?n+=4:n+=2,r.b||r.c?n+=8:(r.a!==1||r.d!==1)&&(n+=r.a===r.d?2:4)}),n}function fo(t,e){if(!t.contours||t.contours.length===0)return e;for(var n=[],r=[],i=[],a=t.contours,o,s,u=!0,l=0,d=a.length;l<d;l++){o=a[l];for(var c=0,f=o.length;c<f;c++){var g=o[c];u?(r.push(g.x),i.push(g.y),u=!1):(r.push(g.x-s.x),i.push(g.y-s.y)),n.push(g.onCurve?ce.default.ONCURVE:0),s=g}}var h=[],p=[],v=[],b,m,P,y=-1;return n.forEach(function(w,k){b=r[k],m=i[k],k===0?(-255<=b&&b<=255&&(w+=ce.default.XSHORT,b>=0&&(w+=ce.default.XSAME),b=Math.abs(b)),-255<=m&&m<=255&&(w+=ce.default.YSHORT,m>=0&&(w+=ce.default.YSAME),m=Math.abs(m)),h.push(P=w),p.push(b),v.push(m)):(b===0?w+=ce.default.XSAME:(-255<=b&&b<=255&&(w+=ce.default.XSHORT,b>0&&(w+=ce.default.XSAME),b=Math.abs(b)),p.push(b)),m===0?w+=ce.default.YSAME:(-255<=m&&m<=255&&(w+=ce.default.YSHORT,m>0&&(w+=ce.default.YSAME),m=Math.abs(m)),v.push(m)),w===P?y===-1?(y=h.length-1,h[y]|=ce.default.REPEAT,h.push(1)):++h[y+1]:(y=-1,h.push(P=w)))}),e.flags=h,e.xCoord=p,e.yCoord=v,e}function co(t){t.support.glyf=[];var e=0,n=t.writeOptions?t.writeOptions.hinting:!1,r=t.writeOptions?t.writeOptions.writeZeroContoursGlyfData:!1;return t.glyf.forEach(function(i){var a={};a=i.compound?a:fo(i,a);var o=i.compound?uo(i,n):lo(i,a,n,r),s=o;s%4&&(s+=4-s%4),a.glyfSize=o,a.size=s,t.support.glyf.push(a),e+=s}),t.support.glyf.tableSize=e,t.head.indexToLocFormat=e>65536?1:0,t.support.glyf.tableSize}});var Br=T(_t=>{"use strict";Object.defineProperty(_t,"__esModule",{value:!0});_t.default=void 0;var ho=xt(J()),yn=xt(Lr()),po=xt(qr()),go=xt(zr()),mo=Je();function xt(t){return t&&t.__esModule?t:{default:t}}var Ml=_t.default=ho.default.create("glyf",[],{read:function(e,n){var r=this.offset,i=n.loca,a=n.maxp.numGlyphs,o=[];e.seek(r);var s=n.readOptions.subset;if(s&&s.length>0){var u={0:!0};u[0]=!0;var l=n.cmap;Object.keys(l).forEach(function(h){if(s.indexOf(+h)>-1){var p=l[h];u[p]=!0}}),n.subsetMap=u;var d={},c=function h(p){var v={};Object.keys(p).forEach(function(b){var m=+b;d[m]=!0,i[m]===i[m+1]?o[m]={contours:[]}:o[m]=(0,yn.default)(e,n,r+i[m]),o[m].compound&&o[m].glyfs.forEach(function(P){d[P.glyphIndex]||(v[P.glyphIndex]=!0)})}),(0,mo.isEmptyObject)(v)||h(v)};return c(u),o}var f,g;for(f=0,g=a-1;f<g;f++)i[f]===i[f+1]?o[f]={contours:[]}:o[f]=(0,yn.default)(e,n,r+i[f]);return n.tables.glyf.length-i[f]<5?o[f]={contours:[]}:o[f]=(0,yn.default)(e,n,r+i[f]),o},write:po.default,size:go.default})});var Nr=T(St=>{"use strict";Object.defineProperty(St,"__esModule",{value:!0});St.default=void 0;var wt={0:"copyright",1:"fontFamily",2:"fontSubFamily",3:"uniqueSubFamily",4:"fullName",5:"version",6:"postScriptName",7:"tradeMark",8:"manufacturer",9:"designer",10:"description",11:"urlOfFontVendor",12:"urlOfFontDesigner",13:"licence",14:"urlOfLicence",16:"preferredFamily",17:"preferredSubFamily",18:"compatibleFull",19:"sampleText"},Wr={};Object.keys(wt).forEach(function(t){Wr[wt[t]]=+t});wt.names=Wr;var El=St.default=wt});var xn=T(Mt=>{"use strict";Object.defineProperty(Mt,"__esModule",{value:!0});Mt.default=void 0;var Cl=Mt.default={0:1,1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:2,10:1,11:1,12:1,13:2,14:1,15:1,16:1,17:1,18:1,19:1,20:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1,31:1,32:3,33:4,34:5,35:6,36:7,37:8,38:9,39:10,40:11,41:12,42:13,43:14,44:15,45:16,46:17,47:18,48:19,49:20,50:21,51:22,52:23,53:24,54:25,55:26,56:27,57:28,58:29,59:30,60:31,61:32,62:33,63:34,64:35,65:36,66:37,67:38,68:39,69:40,70:41,71:42,72:43,73:44,74:45,75:46,76:47,77:48,78:49,79:50,80:51,81:52,82:53,83:54,84:55,85:56,86:57,87:58,88:59,89:60,90:61,91:62,92:63,93:64,94:65,95:66,96:67,97:68,98:69,99:70,100:71,101:72,102:73,103:74,104:75,105:76,106:77,107:78,108:79,109:80,110:81,111:82,112:83,113:84,114:85,115:86,116:87,117:88,118:89,119:90,120:91,121:92,122:93,123:94,124:95,125:96,126:97,160:172,161:163,162:132,163:133,164:189,165:150,166:232,167:134,168:142,169:139,170:157,171:169,172:164,174:138,175:218,176:131,177:147,178:242,179:243,180:141,181:151,182:136,184:222,185:241,186:158,187:170,188:245,189:244,190:246,191:162,192:173,193:201,194:199,195:174,196:98,197:99,198:144,199:100,200:203,201:101,202:200,203:202,204:207,205:204,206:205,207:206,208:233,209:102,210:211,211:208,212:209,213:175,214:103,215:240,216:145,217:214,218:212,219:213,220:104,221:235,222:237,223:137,224:106,225:105,226:107,227:109,228:108,229:110,230:160,231:111,232:113,233:112,234:114,235:115,236:117,237:116,238:118,239:119,240:234,241:120,242:122,243:121,244:123,245:125,246:124,247:184,248:161,249:127,250:126,251:128,252:129,253:236,254:238,255:186,262:253,263:254,268:255,269:256,273:257,286:248,287:249,304:250,305:215,321:226,322:227,338:176,339:177,350:251,351:252,352:228,353:229,376:187,381:230,382:231,402:166,710:216,711:225,728:219,729:220,730:221,731:224,733:223,960:155,8211:178,8212:179,8216:182,8217:183,8218:196,8220:180,8221:181,8222:197,8224:130,8225:194,8226:135,8230:171,8240:198,8249:190,8250:191,8355:247,8482:140,8486:159,8706:152,8710:168,8719:154,8721:153,8722:239,8725:188,8729:195,8730:165,8734:146,8747:156,8776:167,8800:143,8804:148,8805:149,9674:185,61441:192,61442:193,64257:192,64258:193,65535:0}});var $r=T(kt=>{"use strict";Object.defineProperty(kt,"__esModule",{value:!0});kt.default=void 0;var Il=kt.default={0:".notdef",1:".null",2:"nonmarkingreturn",3:"space",4:"exclam",5:"quotedbl",6:"numbersign",7:"dollar",8:"percent",9:"ampersand",10:"quotesingle",11:"parenleft",12:"parenright",13:"asterisk",14:"plus",15:"comma",16:"hyphen",17:"period",18:"slash",19:"zero",20:"one",21:"two",22:"three",23:"four",24:"five",25:"six",26:"seven",27:"eight",28:"nine",29:"colon",30:"semicolon",31:"less",32:"equal",33:"greater",34:"question",35:"at",36:"A",37:"B",38:"C",39:"D",40:"E",41:"F",42:"G",43:"H",44:"I",45:"J",46:"K",47:"L",48:"M",49:"N",50:"O",51:"P",52:"Q",53:"R",54:"S",55:"T",56:"U",57:"V",58:"W",59:"X",60:"Y",61:"Z",62:"bracketleft",63:"backslash",64:"bracketright",65:"asciicircum",66:"underscore",67:"grave",68:"a",69:"b",70:"c",71:"d",72:"e",73:"f",74:"g",75:"h",76:"i",77:"j",78:"k",79:"l",80:"m",81:"n",82:"o",83:"p",84:"q",85:"r",86:"s",87:"t",88:"u",89:"v",90:"w",91:"x",92:"y",93:"z",94:"braceleft",95:"bar",96:"braceright",97:"asciitilde",98:"Adieresis",99:"Aring",100:"Ccedilla",101:"Eacute",102:"Ntilde",103:"Odieresis",104:"Udieresis",105:"aacute",106:"agrave",107:"acircumflex",108:"adieresis",109:"atilde",110:"aring",111:"ccedilla",112:"eacute",113:"egrave",114:"ecircumflex",115:"edieresis",116:"iacute",117:"igrave",118:"icircumflex",119:"idieresis",120:"ntilde",121:"oacute",122:"ograve",123:"ocircumflex",124:"odieresis",125:"otilde",126:"uacute",127:"ugrave",128:"ucircumflex",129:"udieresis",130:"dagger",131:"degree",132:"cent",133:"sterling",134:"section",135:"bullet",136:"paragraph",137:"germandbls",138:"registered",139:"copyright",140:"trademark",141:"acute",142:"dieresis",143:"notequal",144:"AE",145:"Oslash",146:"infinity",147:"plusminus",148:"lessequal",149:"greaterequal",150:"yen",151:"mu",152:"partialdiff",153:"summation",154:"product",155:"pi",156:"integral",157:"ordfeminine",158:"ordmasculine",159:"Omega",160:"ae",161:"oslash",162:"questiondown",163:"exclamdown",164:"logicalnot",165:"radical",166:"florin",167:"approxequal",168:"Delta",169:"guillemotleft",170:"guillemotright",171:"ellipsis",172:"nonbreakingspace",173:"Agrave",174:"Atilde",175:"Otilde",176:"OE",177:"oe",178:"endash",179:"emdash",180:"quotedblleft",181:"quotedblright",182:"quoteleft",183:"quoteright",184:"divide",185:"lozenge",186:"ydieresis",187:"Ydieresis",188:"fraction",189:"currency",190:"guilsinglleft",191:"guilsinglright",192:"fi",193:"fl",194:"daggerdbl",195:"periodcentered",196:"quotesinglbase",197:"quotedblbase",198:"perthousand",199:"Acircumflex",200:"Ecircumflex",201:"Aacute",202:"Edieresis",203:"Egrave",204:"Iacute",205:"Icircumflex",206:"Idieresis",207:"Igrave",208:"Oacute",209:"Ocircumflex",210:"apple",211:"Ograve",212:"Uacute",213:"Ucircumflex",214:"Ugrave",215:"dotlessi",216:"circumflex",217:"tilde",218:"macron",219:"breve",220:"dotaccent",221:"ring",222:"cedilla",223:"hungarumlaut",224:"ogonek",225:"caron",226:"Lslash",227:"lslash",228:"Scaron",229:"scaron",230:"Zcaron",231:"zcaron",232:"brokenbar",233:"Eth",234:"eth",235:"Yacute",236:"yacute",237:"Thorn",238:"thorn",239:"minus",240:"multiply",241:"onesuperior",242:"twosuperior",243:"threesuperior",244:"onehalf",245:"onequarter",246:"threequarters",247:"franc",248:"Gbreve",249:"gbreve",250:"Idotaccent",251:"Scedilla",252:"scedilla",253:"Cacute",254:"cacute",255:"Ccaron",256:"ccaron",257:"dcroat"}});var _n=T(Pt=>{"use strict";Object.defineProperty(Pt,"__esModule",{value:!0});Pt.default=void 0;var vo=Gr(xn()),bo=Gr($r());function Gr(t){return t&&t.__esModule?t:{default:t}}function Et(t){if(!t)return t;for(var e="",n=0,r=t.length,i;n<r;n++)i=t.charCodeAt(n),i!==0&&(e+=String.fromCharCode(i));return e}var Al=Pt.default={stringify:Et,escape:(function(t){function e(n){return t.apply(this,arguments)}return e.toString=function(){return t.toString()},e})(function(t){return t&&String(t).replace(/[\uff-\uffff]/g,function(e){return escape(e).replace("%","\\")})}),getString:function(e){for(var n="",r=0,i=e.length;r<i;r++)n+=String.fromCharCode(e[r]);return n},getUnicodeName:function(e){var n=vo.default[e];return n!==void 0?bo.default[n]:"uni"+e.toString(16).toUpperCase()},toUTF8Bytes:function(e){e=Et(e);for(var n=[],r=0,i=e.length;r<i;r++)if(e.charCodeAt(r)<=127)n.push(e.charCodeAt(r));else{var a=e.codePointAt(r);a>65535&&r++;for(var o=encodeURIComponent(String.fromCodePoint(a)).slice(1).split("%"),s=0;s<o.length;s++)n.push(parseInt(o[s],16))}return n},toUCS2Bytes:function(e){e=Et(e);for(var n=[],r=0,i=e.length,a;r<i;r++)a=e.charCodeAt(r),n.push(a>>8),n.push(a&255);return n},toPascalStringBytes:function(e){var n=[],r=e?e.length<256?e.length:255:0;n.push(r);for(var i=0,a=e.length;i<a;i++){var o=e.charCodeAt(i);n.push(o<128?o:42)}return n},getUTF8String:function(e){for(var n="",r=0,i=e.length;r<i;r++)e[r]<127?n+=String.fromCharCode(e[r]):n+="%"+(256+e[r]).toString(16).slice(1);return unescape(n)},getUCS2String:function(e){for(var n="",r=0,i=e.length;r<i;r+=2)n+=String.fromCharCode((e[r]<<8)+e[r+1]);return n},getPascalString:function(e){for(var n=[],r=0,i=e.length;r<i;){for(var a=e[r++],o="";a-- >0&&r<i;)o+=String.fromCharCode(e[r++]);o=Et(o),n.push(o)}return n}}});var Hr=T(Ct=>{"use strict";Object.defineProperty(Ct,"__esModule",{value:!0});Ct.default=void 0;var Dl=Ct.default={Unicode:0,Macintosh:1,reserved:2,Microsoft:3}});var Xr=T(Ae=>{"use strict";Object.defineProperty(Ae,"__esModule",{value:!0});Ae.win=Ae.mac=void 0;var Ol=Ae.mac={Default:0,"Version1.1":1,ISO10646:2,UnicodeBMP:3,UnicodenonBMP:4,UnicodeVariationSequences:5,FullUnicodecoverage:6},Ll=Ae.win={Symbol:0,UCS2:1,ShiftJIS:2,PRC:3,BigFive:4,Johab:5,UCS4:6}});var Yr=T(Ft=>{"use strict";Object.defineProperty(Ft,"__esModule",{value:!0});Ft.default=void 0;var yo=It(J()),wn=It(Nr()),Ut=It(_n()),Sn=It(Hr()),Mn=Xr();function It(t){return t&&t.__esModule?t:{default:t}}var zl=Ft.default=yo.default.create("name",[],{read:function(e){var n=this.offset;e.seek(n);var r={};r.format=e.readUint16(),r.count=e.readUint16(),r.stringOffset=e.readUint16();var i=[],a=r.count,o,s;for(o=0;o<a;++o)s={},s.platform=e.readUint16(),s.encoding=e.readUint16(),s.language=e.readUint16(),s.nameId=e.readUint16(),s.length=e.readUint16(),s.offset=e.readUint16(),i.push(s);for(n+=r.stringOffset,o=0;o<a;++o)s=i[o],s.name=e.readBytes(n+s.offset,s.length);var u={},l=Sn.default.Macintosh,d=Mn.mac.Default,c=0;for(i.some(function(f){return f.platform===Sn.default.Microsoft&&f.encoding===Mn.win.UCS2&&f.language===1033})&&(l=Sn.default.Microsoft,d=Mn.win.UCS2,c=1033),o=0;o<a;++o)s=i[o],s.platform===l&&s.encoding===d&&s.language===c&&wn.default[s.nameId]&&(u[wn.default[s.nameId]]=c===0?Ut.default.getUTF8String(s.name):Ut.default.getUCS2String(s.name));return u},write:function(e,n){var r=n.support.name;e.writeUint16(0),e.writeUint16(r.length),e.writeUint16(6+r.length*12);var i=0;return r.forEach(function(a){e.writeUint16(a.platform),e.writeUint16(a.encoding),e.writeUint16(a.language),e.writeUint16(a.nameId),e.writeUint16(a.name.length),e.writeUint16(i),i+=a.name.length}),r.forEach(function(a){e.writeBytes(a.name)}),e},size:function(e){var n=e.name,r=[],i=6;Object.keys(n).forEach(function(o){var s=wn.default.names[o],u=Ut.default.toUTF8Bytes(n[o]),l=Ut.default.toUCS2Bytes(n[o]);s!==void 0&&(r.push({nameId:s,platform:1,encoding:0,language:0,name:u}),r.push({nameId:s,platform:3,encoding:1,language:1033,name:l}),i+=24+u.length+l.length)});var a=["platform","encoding","language","nameId"];return r=r.sort(function(o,s){var u=0;return a.some(function(l){var d=o[l]-s[l];return d?(u=d,!0):!1}),u}),e.support.name=r,i}})});var jr=T(At=>{"use strict";Object.defineProperty(At,"__esModule",{value:!0});At.default=void 0;var xo=Vr(J()),te=Vr(xe());function Vr(t){return t&&t.__esModule?t:{default:t}}var Wl=At.default=xo.default.create("hhea",[["version",te.default.Fixed],["ascent",te.default.Int16],["descent",te.default.Int16],["lineGap",te.default.Int16],["advanceWidthMax",te.default.Uint16],["minLeftSideBearing",te.default.Int16],["minRightSideBearing",te.default.Int16],["xMaxExtent",te.default.Int16],["caretSlopeRise",te.default.Int16],["caretSlopeRun",te.default.Int16],["caretOffset",te.default.Int16],["reserved0",te.default.Int16],["reserved1",te.default.Int16],["reserved2",te.default.Int16],["reserved3",te.default.Int16],["metricDataFormat",te.default.Int16],["numOfLongHorMetrics",te.default.Uint16]])});var Qr=T(Tt=>{"use strict";Object.defineProperty(Tt,"__esModule",{value:!0});Tt.default=void 0;var _o=wo(J());function wo(t){return t&&t.__esModule?t:{default:t}}var $l=Tt.default=_o.default.create("hmtx",[],{read:function(e,n){var r=this.offset;e.seek(r);var i=n.hhea.numOfLongHorMetrics,a=[],o,s;for(o=0;o<i;++o)s={},s.advanceWidth=e.readUint16(),s.leftSideBearing=e.readInt16(),a.push(s);var u=a[i-1].advanceWidth,l=n.maxp.numGlyphs-i;for(o=0;o<l;++o)s={},s.advanceWidth=u,s.leftSideBearing=e.readInt16(),a.push(s);return a},write:function(e,n){var r,i=n.hhea.numOfLongHorMetrics;for(r=0;r<i;++r)e.writeUint16(n.glyf[r].advanceWidth),e.writeInt16(n.glyf[r].leftSideBearing);var a=n.glyf.length-i;for(r=0;r<a;++r)e.writeInt16(n.glyf[i+r].leftSideBearing);return e},size:function(e){for(var n=0,r=e.glyf[e.glyf.length-1].advanceWidth,i=e.glyf.length-2;i>=0&&r===e.glyf[i].advanceWidth;i--)n++;return e.hhea.numOfLongHorMetrics=e.glyf.length-n,4*e.hhea.numOfLongHorMetrics+2*n}})});var Kr=T(Rt=>{"use strict";Object.defineProperty(Rt,"__esModule",{value:!0});Rt.default=void 0;var Jr=Dt(J()),ve=Dt(xe()),Zr=Dt(_n()),So=Dt(xn());function Dt(t){return t&&t.__esModule?t:{default:t}}var Mo=Jr.default.create("posthead",[["format",ve.default.Fixed],["italicAngle",ve.default.Fixed],["underlinePosition",ve.default.Int16],["underlineThickness",ve.default.Int16],["isFixedPitch",ve.default.Uint32],["minMemType42",ve.default.Uint32],["maxMemType42",ve.default.Uint32],["minMemType1",ve.default.Uint32],["maxMemType1",ve.default.Uint32]]),Hl=Rt.default=Jr.default.create("post",[],{read:function(e,n){var r=e.readFixed(this.offset),i=new Mo(this.offset).read(e,n);if(r===2){for(var a=e.readUint16(),o=[],s=0;s<a;++s)o.push(e.readUint16());var u=e.offset,l=n.tables.post.length-(u-this.offset),d=e.readBytes(e.offset,l);i.nameIndex=o,i.names=Zr.default.getPascalString(d)}else r===2.5&&(i.format=3);return i},write:function(e,n){var r=n.post||{format:3};if(e.writeFixed(r.format),e.writeFixed(r.italicAngle||0),e.writeInt16(r.underlinePosition||0),e.writeInt16(r.underlineThickness||0),e.writeUint32(r.isFixedPitch||0),e.writeUint32(r.minMemType42||0),e.writeUint32(r.maxMemType42||0),e.writeUint32(r.minMemType1||0),e.writeUint32(r.maxMemType1||0),r.format===2){var i=n.glyf.length;e.writeUint16(i);for(var a=n.support.post.nameIndex,o=0,s=a.length;o<s;o++)e.writeUint16(a[o]);n.support.post.names.forEach(function(u){e.writeBytes(u)})}},size:function(e){var n=e.glyf.length;if(e.post=e.post||{},e.post.format=e.post.format||3,e.post.maxMemType1=n,e.post.format===3||e.post.format===1)return 32;for(var r=34+n*2,i=[],a=[],o=0,s=0;s<n;s++)if(s===0)a.push(0);else{var u=e.glyf[s],l=u.unicode?u.unicode[0]:0,d=So.default[l];if(d!==void 0)a.push(d);else{var c=u.name;if(!c||c.charCodeAt(0)<32)a.push(258+o++),i.push([0]),r++;else{a.push(258+o++);var f=Zr.default.toPascalStringBytes(c);i.push(f),r+=f.length}}}return e.support.post={nameIndex:a,names:i},r}})});var ti=T(Ot=>{"use strict";Object.defineProperty(Ot,"__esModule",{value:!0});Ot.default=void 0;var kn=ei(J()),R=ei(xe());function ei(t){return t&&t.__esModule?t:{default:t}}var Yl=Ot.default=kn.default.create("OS/2",[["version",R.default.Uint16],["xAvgCharWidth",R.default.Int16],["usWeightClass",R.default.Uint16],["usWidthClass",R.default.Uint16],["fsType",R.default.Uint16],["ySubscriptXSize",R.default.Uint16],["ySubscriptYSize",R.default.Uint16],["ySubscriptXOffset",R.default.Uint16],["ySubscriptYOffset",R.default.Uint16],["ySuperscriptXSize",R.default.Uint16],["ySuperscriptYSize",R.default.Uint16],["ySuperscriptXOffset",R.default.Uint16],["ySuperscriptYOffset",R.default.Uint16],["yStrikeoutSize",R.default.Uint16],["yStrikeoutPosition",R.default.Uint16],["sFamilyClass",R.default.Uint16],["bFamilyType",R.default.Uint8],["bSerifStyle",R.default.Uint8],["bWeight",R.default.Uint8],["bProportion",R.default.Uint8],["bContrast",R.default.Uint8],["bStrokeVariation",R.default.Uint8],["bArmStyle",R.default.Uint8],["bLetterform",R.default.Uint8],["bMidline",R.default.Uint8],["bXHeight",R.default.Uint8],["ulUnicodeRange1",R.default.Uint32],["ulUnicodeRange2",R.default.Uint32],["ulUnicodeRange3",R.default.Uint32],["ulUnicodeRange4",R.default.Uint32],["achVendID",R.default.String,4],["fsSelection",R.default.Uint16],["usFirstCharIndex",R.default.Uint16],["usLastCharIndex",R.default.Uint16],["sTypoAscender",R.default.Int16],["sTypoDescender",R.default.Int16],["sTypoLineGap",R.default.Int16],["usWinAscent",R.default.Uint16],["usWinDescent",R.default.Uint16],["ulCodePageRange1",R.default.Uint32],["ulCodePageRange2",R.default.Uint32],["sxHeight",R.default.Int16],["sCapHeight",R.default.Int16],["usDefaultChar",R.default.Uint16],["usBreakChar",R.default.Uint16],["usMaxContext",R.default.Uint16]],{read:function(e,n){var r=e.readUint16(this.offset),i=this.struct;r===0?i=i.slice(0,39):r===1&&(i=i.slice(0,41));var a=kn.default.create("os2head",i),o=new a(this.offset).read(e,n),s={ulCodePageRange1:1,ulCodePageRange2:0,sxHeight:0,sCapHeight:0,usDefaultChar:0,usBreakChar:32,usMaxContext:0};return Object.assign(s,o)},size:function(e){var n=16384,r=16384,i=-16384,a=-16384,o=-1,s=16384,u=16384,l=-16384,d=0,c=1114111,f=-1,g=0,h=0,p=0,v=0,b=0,m=0,P=0,y=e.writeOptions?e.writeOptions.hinting:!1;if(y&&(e.cvt&&(b=Math.max(b,e.cvt.length)),e.prep&&(b=Math.max(b,e.prep.length)),e.fpgm&&(b=Math.max(b,e.fpgm.length))),e.glyf.forEach(function(C){if(C.compound){var B=0,W=0;C.glyfs.forEach(function(x){var _=e.glyf[x.glyphIndex];_&&(B+=_.contours?_.contours.length:0,_.contours&&_.contours.length&&_.contours.forEach(function(S){W+=S.length}))}),m=Math.max(m,C.glyfs.length),p=Math.max(p,W),v=Math.max(v,B)}else if(C.contours&&C.contours.length){h=Math.max(h,C.contours.length);var Y=0;C.contours.forEach(function(x){Y+=x.length}),g=Math.max(g,Y)}y&&C.instructions&&(b=Math.max(b,C.instructions.length)),C.xMin!=null&&C.xMin<n&&(n=C.xMin),C.yMin!=null&&C.yMin<r&&(r=C.yMin),C.xMax!=null&&C.xMax>i&&(i=C.xMax),C.yMax!=null&&C.yMax>a&&(a=C.yMax),o=Math.max(o,C.advanceWidth),s=Math.min(s,C.leftSideBearing),C.xMax!=null&&(u=Math.min(u,C.advanceWidth-C.xMax),l=Math.max(l,C.xMax)),C.advanceWidth!=null&&(d+=C.advanceWidth,P++);var K=C.unicode;typeof C.unicode=="number"&&(K=[C.unicode]),Array.isArray(K)&&K.forEach(function(x){x!==65535&&(c=Math.min(c,x),f=Math.max(f,x))})}),e["OS/2"].version=4,e["OS/2"].achVendID=(e["OS/2"].achVendID+"    ").slice(0,4),e["OS/2"].xAvgCharWidth=d/(P||1),e["OS/2"].ulUnicodeRange2=268435456,e["OS/2"].usFirstCharIndex=c,e["OS/2"].usLastCharIndex=f,e.hhea.version=e.hhea.version||1,e.hhea.advanceWidthMax=o,e.hhea.minLeftSideBearing=s,e.hhea.minRightSideBearing=u,e.hhea.xMaxExtent=l,e.head.version=e.head.version||1,e.head.lowestRecPPEM=e.head.lowestRecPPEM||8,e.head.xMin=n,e.head.yMin=r,e.head.xMax=i,e.head.yMax=a,e.support.head){var w=e.support.head,k=w.xMin,M=w.yMin,U=w.xMax,I=w.yMax;k!=null&&(e.head.xMin=k),M!=null&&(e.head.yMin=M),U!=null&&(e.head.xMax=U),I!=null&&(e.head.yMax=I)}if(e.support.hhea){var E=e.support.hhea,D=E.advanceWidthMax,X=E.xMaxExtent,L=E.minLeftSideBearing,H=E.minRightSideBearing;D!=null&&(e.hhea.advanceWidthMax=D),X!=null&&(e.hhea.xMaxExtent=X),L!=null&&(e.hhea.minLeftSideBearing=L),H!=null&&(e.hhea.minRightSideBearing=H)}return e.maxp=e.maxp||{},e.support.maxp={version:1,numGlyphs:e.glyf.length,maxPoints:g,maxContours:h,maxCompositePoints:p,maxCompositeContours:v,maxZones:e.maxp.maxZones||0,maxTwilightPoints:e.maxp.maxTwilightPoints||0,maxStorage:e.maxp.maxStorage||0,maxFunctionDefs:e.maxp.maxFunctionDefs||0,maxStackElements:e.maxp.maxStackElements||0,maxSizeOfInstructions:b,maxComponentElements:m,maxComponentDepth:m?1:0},kn.default.size.call(this,e)}})});var ni=T(Lt=>{"use strict";Object.defineProperty(Lt,"__esModule",{value:!0});Lt.default=void 0;var ko=Eo(J());function Eo(t){return t&&t.__esModule?t:{default:t}}var jl=Lt.default=ko.default.create("fpgm",[],{read:function(e,n){var r=n.tables.fpgm.length;return e.readBytes(this.offset,r)},write:function(e,n){n.fpgm&&e.writeBytes(n.fpgm,n.fpgm.length)},size:function(e){return e.fpgm?e.fpgm.length:0}})});var ri=T(qt=>{"use strict";Object.defineProperty(qt,"__esModule",{value:!0});qt.default=void 0;var Po=Co(J());function Co(t){return t&&t.__esModule?t:{default:t}}var Zl=qt.default=Po.default.create("cvt",[],{read:function(e,n){var r=n.tables.cvt.length;return e.readBytes(this.offset,r)},write:function(e,n){n.cvt&&e.writeBytes(n.cvt,n.cvt.length)},size:function(e){return e.cvt?e.cvt.length:0}})});var ii=T(zt=>{"use strict";Object.defineProperty(zt,"__esModule",{value:!0});zt.default=void 0;var Uo=Io(J());function Io(t){return t&&t.__esModule?t:{default:t}}var Kl=zt.default=Uo.default.create("prep",[],{read:function(e,n){var r=n.tables.prep.length;return e.readBytes(this.offset,r)},write:function(e,n){n.prep&&e.writeBytes(n.prep,n.prep.length)},size:function(e){return e.prep?e.prep.length:0}})});var ai=T(Bt=>{"use strict";Object.defineProperty(Bt,"__esModule",{value:!0});Bt.default=void 0;var Fo=Ao(J());function Ao(t){return t&&t.__esModule?t:{default:t}}var tu=Bt.default=Fo.default.create("gasp",[],{read:function(e,n){var r=n.tables.gasp.length;return e.readBytes(this.offset,r)},write:function(e,n){n.gasp&&e.writeBytes(n.gasp,n.gasp.length)},size:function(e){return e.gasp?e.gasp.length:0}})});var oi=T(Wt=>{"use strict";Object.defineProperty(Wt,"__esModule",{value:!0});Wt.default=void 0;var To=Do(J());function Do(t){return t&&t.__esModule?t:{default:t}}var ru=Wt.default=To.default.create("GPOS",[],{read:function(e,n){var r=n.tables.GPOS.length;return e.readBytes(this.offset,r)},write:function(e,n){n.GPOS&&e.writeBytes(n.GPOS,n.GPOS.length)},size:function(e){return e.GPOS?e.GPOS.length:0}})});var si=T(Nt=>{"use strict";Object.defineProperty(Nt,"__esModule",{value:!0});Nt.default=void 0;var Ro=Oo(J());function Oo(t){return t&&t.__esModule?t:{default:t}}var au=Nt.default=Ro.default.create("kern",[],{read:function(e,n){var r=n.tables.kern.length;return e.readBytes(this.offset,r)},write:function(e,n){n.kern&&e.writeBytes(n.kern,n.kern.length)},size:function(e){return e.kern?e.kern.length:0}})});var li=T($t=>{"use strict";Object.defineProperty($t,"__esModule",{value:!0});$t.default=void 0;var Lo=qo(J());function qo(t){return t&&t.__esModule?t:{default:t}}var su=$t.default=Lo.default.create("kerx",[],{read:function(e,n){var r=n.tables.kerx.length;return e.readBytes(this.offset,r)},write:function(e,n){n.kerx&&e.writeBytes(n.kerx,n.kerx.length)},size:function(e){return e.kerx?e.kerx.length:0}})});var ui=T(Gt=>{"use strict";Object.defineProperty(Gt,"__esModule",{value:!0});Gt.default=void 0;var zo=ne(wr()),Bo=ne(kr()),Wo=ne(Pr()),No=ne(Dr()),$o=ne(Br()),Go=ne(Yr()),Ho=ne(jr()),Xo=ne(Qr()),Yo=ne(Kr()),Vo=ne(ti()),jo=ne(ni()),Qo=ne(ri()),Zo=ne(ii()),Jo=ne(ai()),Ko=ne(oi()),es=ne(si()),ts=ne(li());function ne(t){return t&&t.__esModule?t:{default:t}}var uu=Gt.default={head:zo.default,maxp:Bo.default,loca:Wo.default,cmap:No.default,glyf:$o.default,name:Go.default,hhea:Ho.default,hmtx:Xo.default,post:Yo.default,"OS/2":Vo.default,fpgm:jo.default,cvt:Qo.default,prep:Zo.default,gasp:Jo.default,GPOS:Ko.default,kern:es.default,kerx:ts.default}});var di=T(En=>{"use strict";Object.defineProperty(En,"__esModule",{value:!0});En.default=is;function ns(t){var e=arguments.length>1&&arguments[1]!==void 0?arguments[1]:0,n=arguments.length>2?arguments[2]:void 0;if(n=n??t.byteLength,e+n>t.byteLength)throw new Error("check sum out of bound");for(var r=Math.floor(n/4),i=new DataView(t,e,n),a=0,o=0;o<r;)a+=i.getUint32(4*o++,!1);var s=n-r*4;if(s)for(e=r*4;s>0;)a+=i.getUint8(e,!1)<<s*8,e++,s--;return a%4294967296}function rs(t){var e=arguments.length>1&&arguments[1]!==void 0?arguments[1]:0,n=arguments.length>2?arguments[2]:void 0;if(n=n||t.length,e+n>t.length)throw new Error("check sum out of bound");for(var r=Math.floor(n/4),i=0,a=0;a<r;)i+=(t[a++]<<24)+(t[a++]<<16)+(t[a++]<<8)+t[a++];var o=n-r*4;if(o)for(e=r*4;o>0;)i+=t[e]<<o*8,e++,o--;return i%4294967296}function is(t,e,n){if(t instanceof ArrayBuffer)return ns(t,e,n);if(t instanceof Array)return rs(t,e,n);throw new Error("not support checksum buffer type")}});var pi=T(Ht=>{"use strict";Object.defineProperty(Ht,"__esModule",{value:!0});Ht.default=void 0;var as=We(cr()),os=We(xr()),fi=We(ui()),ci=We(di()),Pn=We(it());function We(t){return t&&t.__esModule?t:{default:t}}function Be(t){"@babel/helpers - typeof";return Be=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},Be(t)}function ss(t,e){if(!(t instanceof e))throw new TypeError("Cannot call a class as a function")}function hi(t,e){for(var n=0;n<e.length;n++){var r=e[n];r.enumerable=r.enumerable||!1,r.configurable=!0,"value"in r&&(r.writable=!0),Object.defineProperty(t,us(r.key),r)}}function ls(t,e,n){return e&&hi(t.prototype,e),n&&hi(t,n),Object.defineProperty(t,"prototype",{writable:!1}),t}function us(t){var e=ds(t,"string");return Be(e)=="symbol"?e:e+""}function ds(t,e){if(Be(t)!="object"||!t)return t;var n=t[Symbol.toPrimitive];if(n!==void 0){var r=n.call(t,e||"default");if(Be(r)!="object")return r;throw new TypeError("@@toPrimitive must return a primitive value.")}return(e==="string"?String:Number)(t)}var fs=["OS/2","cmap","glyf","head","hhea","hmtx","loca","maxp","name","post"],cu=Ht.default=(function(){function t(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};ss(this,t),this.options={writeZeroContoursGlyfData:e.writeZeroContoursGlyfData||!1,hinting:e.hinting||!1,kerning:e.kerning||!1,support:e.support}}return ls(t,[{key:"resolveTTF",value:function(n){n.version=n.version||1,n.numTables=n.writeOptions.tables.length,n.entrySelector=Math.floor(Math.log(n.numTables)/Math.LN2),n.searchRange=Math.pow(2,n.entrySelector)*16,n.rangeShift=n.numTables*16-n.searchRange,n.head.checkSumAdjustment=0,n.head.magickNumber=1594834165,typeof n.head.created=="string"&&(n.head.created=/^\d+$/.test(n.head.created)?+n.head.created:Date.parse(n.head.created)),typeof n.head.modified=="string"&&(n.head.modified=/^\d+$/.test(n.head.modified)?+n.head.modified:Date.parse(n.head.modified)),n.head.created||(n.head.created=Date.now()),n.head.modified||(n.head.modified=n.head.created);var r={};n.glyf.forEach(function(i,a){i.unicode&&(i.unicode=i.unicode.sort(),i.unicode.forEach(function(o){r[o]?Pn.default.raise({number:10200,data:a},a):r[o]=!0}))})}},{key:"dump",value:function(n){n.support=Object.assign({},this.options.support);var r=12+n.numTables*16,i=0;n.support.tables=[],n.writeOptions.tables.forEach(function(u){var l=r,d=fi.default[u],c=new d().size(n),f=c;u==="head"&&(i=l),f%4&&(f+=4-f%4),n.support.tables.push({name:u,checkSum:0,offset:l,length:c,size:f}),r+=f});var a=new as.default(new ArrayBuffer(r));a.writeFixed(n.version),a.writeUint16(n.numTables),a.writeUint16(n.searchRange),a.writeUint16(n.entrySelector),a.writeUint16(n.rangeShift),new os.default().write(a,n),n.support.tables.forEach(function(u){var l=a.offset,d=fi.default[u.name];new d().write(a,n),u.length%4&&a.writeEmpty(4-u.length%4),u.checkSum=(0,ci.default)(a.getBuffer(),l,u.size)}),n.support.tables.forEach(function(u,l){var d=12+l*16+4;a.writeUint32(u.checkSum,d)});var o=(2981146554-(0,ci.default)(a.getBuffer())+4294967296)%4294967296;a.writeUint32(o,i+8),delete n.writeOptions,delete n.support;var s=a.getBuffer();return a.dispose(),s}},{key:"prepareDump",value:function(n){(!n.glyf||n.glyf.length===0)&&Pn.default.raise(10201),(!n["OS/2"]||!n.head||!n.name)&&Pn.default.raise(10204);var r=fs.slice(0);n.writeOptions={},this.options.hinting&&["cvt","fpgm","prep","gasp","GPOS","kern","kerx"].forEach(function(i){n[i]&&r.push(i)}),this.options.kerning&&["GPOS","kern","kerx"].forEach(function(i){n[i]&&r.push(i)}),n.writeOptions.writeZeroContoursGlyfData=!!this.options.writeZeroContoursGlyfData,n.writeOptions.hinting=!!this.options.hinting,n.writeOptions.kerning=!!this.options.kerning,n.writeOptions.tables=r.sort()}},{key:"write",value:function(n){this.prepareDump(n),this.resolveTTF(n);var r=this.dump(n);return r}},{key:"dispose",value:function(){delete this.options}}])})()});var gi=T(Xt=>{"use strict";Object.defineProperty(Xt,"__esModule",{value:!0});Xt.default=void 0;var pu=Xt.default={version:1,numTables:10,searchRange:128,entrySelector:3,rangeShift:64,head:{version:1,fontRevision:1,checkSumAdjustment:0,magickNumber:1594834165,flags:11,unitsPerEm:1024,created:14289408e5,modified:14289408e5,xMin:34,yMin:0,xMax:306,yMax:682,macStyle:0,lowestRecPPEM:8,fontDirectionHint:2,indexToLocFormat:0,glyphDataFormat:0},glyf:[{contours:[[{x:34,y:0,onCurve:!0},{x:34,y:682,onCurve:!0},{x:306,y:682,onCurve:!0},{x:306,y:0,onCurve:!0}],[{x:68,y:34,onCurve:!0},{x:272,y:34,onCurve:!0},{x:272,y:648,onCurve:!0},{x:68,y:648,onCurve:!0}]],xMin:34,yMin:0,xMax:306,yMax:682,advanceWidth:374,leftSideBearing:34,name:".notdef"}],cmap:{},name:{fontFamily:"fonteditor",fontSubFamily:"Medium",uniqueSubFamily:"FontEditor 1.0 : fonteditor",version:"Version 1.0 ; FontEditor (v0.0.1)",postScriptName:"fonteditor",fullName:"fonteditor"},hhea:{version:1,ascent:812,descent:-212,lineGap:92,advanceWidthMax:374,minLeftSideBearing:34,minRightSideBearing:68,xMaxExtent:306,caretSlopeRise:1,caretSlopeRun:0,caretOffset:0,reserved0:0,reserved1:0,reserved2:0,reserved3:0,metricDataFormat:0,numOfLongHorMetrics:1},post:{italicAngle:0,postoints:65411,underlinePosition:50,underlineThickness:0,isFixedPitch:0,minMemType42:0,maxMemType42:0,minMemType1:0,maxMemType1:1,format:2},maxp:{version:1,numGlyphs:0,maxPoints:0,maxContours:0,maxCompositePoints:0,maxCompositeContours:0,maxZones:0,maxTwilightPoints:0,maxStorage:0,maxFunctionDefs:0,maxStackElements:0,maxSizeOfInstructions:0,maxComponentElements:0,maxComponentDepth:0},"OS/2":{version:4,xAvgCharWidth:1031,usWeightClass:400,usWidthClass:5,fsType:0,ySubscriptXSize:665,ySubscriptYSize:716,ySubscriptXOffset:0,ySubscriptYOffset:143,ySuperscriptXSize:665,ySuperscriptYSize:716,ySuperscriptXOffset:0,ySuperscriptYOffset:491,yStrikeoutSize:51,yStrikeoutPosition:265,sFamilyClass:0,bFamilyType:2,bSerifStyle:0,bWeight:6,bProportion:3,bContrast:0,bStrokeVariation:0,bArmStyle:0,bLetterform:0,bMidline:0,bXHeight:0,ulUnicodeRange1:1,ulUnicodeRange2:268435456,ulUnicodeRange3:0,ulUnicodeRange4:0,achVendID:"PfEd",fsSelection:192,usFirstCharIndex:65535,usLastCharIndex:-1,sTypoAscender:812,sTypoDescender:-212,sTypoLineGap:92,usWinAscent:812,usWinDescent:212,ulCodePageRange1:1,ulCodePageRange2:0,sxHeight:792,sCapHeight:0,usDefaultChar:0,usBreakChar:32,usMaxContext:1}}});var mi=T(Yt=>{"use strict";Object.defineProperty(Yt,"__esModule",{value:!0});Yt.default=void 0;var mu=Yt.default={fontId:"fonteditor",name:{fontFamily:"fonteditor",fontSubFamily:"Medium",uniqueSubFamily:"FontEditor 1.0 : fonteditor",version:"Version 1.0; FontEditor (v1.0)",postScriptName:"fonteditor"}}});var bi=T(Cn=>{"use strict";Object.defineProperty(Cn,"__esModule",{value:!0});Cn.default=gs;var cs=Je(),hs=vi(gi()),ps=vi(mi());function vi(t){return t&&t.__esModule?t:{default:t}}function gs(){var t=(0,cs.clone)(hs.default);return Object.assign(t.name,ps.default.name),t.head.created=t.head.modified=Date.now(),t}});var qn=["in","cm","mm","px","pt"],ue={in:25.4,cm:10,mm:1,pt:.35277777777777775,px:.26458333333333334};function zn(t){let e=t._p.drawingContext;if(!(e instanceof CanvasRenderingContext2D))return;let n=e.canvas,r=new Map,i,a,o=!1,s=[];function u(g,h){let p=e[g];if(!p)return;let v=function(...b){try{h(...b)}catch{l()}return p.apply(this,b)};r.set(g,{fn:p,wrapper:v,own:Object.prototype.hasOwnProperty.call(e,g)}),e[g]=v}function l(){a&&(a.canvas.width=0),a=i=null}function d(){a&&(i.layers.push({image:a.canvas.toDataURL()}),a.canvas.width=0,a=null)}function c(g=!1){return(!o||g&&o!==!0)&&e.globalCompositeOperation==="source-over"&&(!e.filter||e.filter==="none")&&e.shadowColor==="rgba(0, 0, 0, 0)"}u("save",()=>s.push(o)),u("restore",()=>{s.length&&(o=s.pop())});let f;u("beginPath",()=>{f=i?{shape:new Path2D,matrix:e.getTransform()}:null});for(let g of["rect","arc","arcTo","ellipse","roundRect","lineTo","moveTo","bezierCurveTo","quadraticCurveTo","closePath"])u(g,(...h)=>{f&&(String(e.getTransform())!==String(f.matrix)?f=null:f.shape[g](...h))});u("clip",(g,h)=>{let p=g instanceof Path2D,v=p?{shape:g,matrix:e.getTransform()}:f;o=v&&!o?{shape:new Path2D(v.shape),matrix:v.matrix,rule:p?h:g}:!0});for(let g of["clearRect","putImageData","strokeText","reset"])u(g,l);for(let g of["drawImage","stroke","fill","fillRect","strokeRect"])u(g,(...h)=>{if(i){if(!c(!0)||h[0]===n)return l();if((g==="stroke"||g==="fill")&&!(h[0]instanceof Path2D)){if(!f||String(e.getTransform())!==String(f.matrix))return l();h.unshift(f.shape)}if(g==="fillRect"&&!o&&e.getTransform().is2D&&typeof e.fillStyle=="string"){let{a:p,b:v,c:b,d:m,e:P,f:y}=e.getTransform(),[w,k,M,U]=h;if(!v&&!b&&w*p+P<=0&&k*m+y<=0&&(w+M)*p+P>=n.width&&(k+U)*m+y>=n.height)return l();d(),i.layers.push({rect:[w,k,M,U],matrix:[p,v,b,m,P,y],color:e.fillStyle,alpha:e.globalAlpha});return}if(!a){let p=document.createElement("canvas");p.width=n.width,p.height=n.height,a=p.getContext("2d")}if(o&&(a.save(),a.setTransform(o.matrix),a.clip(o.shape,o.rule||"nonzero")),a.setTransform(e.getTransform()),a.globalAlpha=e.globalAlpha,a.imageSmoothingEnabled=e.imageSmoothingEnabled,a.imageSmoothingQuality=e.imageSmoothingQuality,g!=="drawImage"){for(let p of["strokeStyle","fillStyle","lineCap","lineJoin","lineWidth","miterLimit","lineDashOffset"])a[p]=e[p];a.setLineDash(e.getLineDash())}a[g](...h),o&&a.restore()}});return u("fillText",(g,h,p,v)=>{if(!c()||typeof e.fillStyle!="string"||v!==void 0||e.direction==="rtl"||typeof g!="string"||!Number.isFinite(h+p))return l();if(!g||!e.globalAlpha)return;if(!i){let E=document.createElement("canvas");E.width=n.width,E.height=n.height;let D=E.getContext("2d");t._bleedGfx&&D.drawImage(t._bleedGfx.canvas,0,0,E.width,E.height),D.drawImage(n,0,0),i={width:E.width,height:E.height,layers:[{image:E.toDataURL()}]},E.width=0}d();let b=e.textBaseline;if(b!=="alphabetic"){let E=e.measureText(g).actualBoundingBoxAscent;e.textBaseline="alphabetic";try{p+=e.measureText(g).actualBoundingBoxAscent-E}finally{e.textBaseline=b}}let{a:m,b:P,c:y,d:w,e:k,f:M}=e.getTransform(),U=[m,P,y,w,k,M],I=i.layers.at(-1);if(I.text&&I.y===p&&I.anchor==="start"&&["left","start"].includes(e.textAlign)&&I.font===e.font&&I.color===e.fillStyle&&I.alpha===e.globalAlpha&&I.spacing===e.letterSpacing&&U.every((E,D)=>E===I.matrix[D])&&I.text.length<256&&Math.abs(I.x+e.measureText(I.text+" ").width-h)<.02){I.text+=" "+g;return}i.layers.push({text:g,x:h,y:p,matrix:U,font:e.font,color:e.fillStyle,alpha:e.globalAlpha,anchor:e.textAlign==="center"?"middle":["right","end"].includes(e.textAlign)?"end":"start",spacing:e.letterSpacing})}),g=>{try{if(d(),i&&i.width===n.width&&i.height===n.height)return i}catch{}finally{if(l(),g)for(let[h,{fn:p,wrapper:v,own:b}]of r)e[h]===v&&(b?e[h]=p:delete e[h])}}}async function Bn(t,e,n){let r=document.createElement("div");r.id="p5book-paper";let i=document.createElement("style"),a=t.bleedWidth*e,o=t.bleedHeight*e;i.textContent=`
    #p5book-paper{display:none}
    @media print{
      @page{size:${a}mm ${o}mm;margin:0}
      html,body{display:block!important;margin:0!important;padding:0!important;width:auto!important;height:auto!important;overflow:visible!important;transform:none!important}
      body>*:not(#p5book-paper){display:none!important}
      #p5book-paper{display:block!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}
      #p5book-paper>svg{display:block!important;width:100%!important;height:100vh!important;break-before:page;overflow:hidden!important}
      #p5book-paper>svg:first-child{break-before:auto}
    }`;let s=(l,d)=>{let c=document.createElementNS("http://www.w3.org/2000/svg",l);for(let[f,g]of Object.entries(d))c.setAttribute(f,g);return c},u=()=>{r.remove(),i.remove(),window.removeEventListener("afterprint",u)};document.head.append(i),document.body.append(r);try{for(let l=0;l<t._pageImages.length;l++){let d=t._printPages[l],c=d?.width||a,f=d?.height||o,g=s("svg",{viewBox:`0 0 ${c} ${f}`,width:c,height:f,preserveAspectRatio:"none"});g.style.aspectRatio=a+"/"+o;for(let h of d?.layers||[{image:t._pageImages[l]}])if(h.image)g.append(s("image",{href:h.image,width:c,height:f,preserveAspectRatio:"none"}));else if(h.rect){let[p,v,b,m]=h.rect;g.append(s("rect",{x:Math.min(p,p+b),y:Math.min(v,v+m),width:Math.abs(b),height:Math.abs(m),transform:"matrix("+h.matrix.join(" ")+")",fill:h.color,opacity:h.alpha}))}else{let p=s("text",{x:h.x,y:h.y,transform:"matrix("+h.matrix.join(" ")+")",fill:h.color,opacity:h.alpha,"text-anchor":h.anchor});p.style.font=h.font,p.style.whiteSpace="pre",p.style.letterSpacing=h.spacing||"normal",p.textContent=h.text,g.append(p)}if(t._printMarks&&t._bleed){let h=t._bleed*e;for(let p of[h,a-h])for(let v of[h,o-h]){let b=p===h?1:-1,m=v===h?1:-1;g.append(s("path",{transform:`scale(${c/a} ${f/o})`,d:`M${p-b*h} ${v}H${p-b}M${p} ${v-m*h}V${v-m}`,stroke:"#555","stroke-width":.3}))}}r.append(g),l%25===24&&(n(l+1,t._pageImages.length),await new Promise(h=>setTimeout(h,0)))}await document.fonts.ready,window.addEventListener("afterprint",u),window.print()}catch(l){throw u(),l}}var Ri=`
  attribute vec2 uv;
  uniform vec2 scale, origin;
  uniform float time, side, direction, corner, single;
  varying vec2 page;
  varying float light, shine, shadow, height;

  const float PI = 3.14159265;
  void main() {
    page = uv;
    float u = uv.x, v = uv.y - .5;
    float lift = sin(PI * time);
    float skew = corner * v * lift;
    float angle = PI * time + .72 * skew;
    // At takeoff and landing, neither tangent may point below the book.
    float bend = min(.91 * lift, .98 * min(angle, PI - angle));
    float tangent = angle + (2. * u - 1.) * bend;
    float x = side * u, y = v, z = 0.;
    float radius = .135 * lift;
    float fold = (1. - time) * (1. - .42 * lift) + .16 * skew;
    shadow = 0.;
    light = 1.;
    shine = 0.;

    if (side == 0.) {
      if (single > .5) {
        // Roll a single sheet around a cylinder travelling toward the spine.
        float d = max(0., u - fold);
        tangent = min(PI, d / max(.0001, radius));
        x = u - d + radius * sin(tangent) - max(0., d - PI * radius);
        z = radius * (1. - cos(tangent));
        y += .038 * corner * lift * (x - u);
      } else {
        // Integrate the tangent over the sheet so the paper keeps its length.
        // The grabbed corner leads the other edge while the spine stays fixed.
        float arc = u * bend;
        float chord = arc < .0001 ? u : u * sin(arc) / arc;
        x = chord * cos(angle - bend + arc);
        z = chord * sin(angle - bend + arc);
        y -= corner * .019 * u * u * lift;
      }
      float normal = abs(cos(tangent));
      light = 1. - .36 * (1. - normal) - .09 * z;
      shine = lift * (.025 + .15 * pow(max(0., 1. - abs(normal - .74)), 9.));
    } else if (single > .5) {
      float distance = max(0., u - fold - radius);
      shadow = .48 * lift * exp(-distance / (.012 + .075 * lift));
    } else {
      // Project the free edge onto the book. Its penumbra widens with height.
      float reach = bend < .0001 ? 1. : sin(bend) / bend;
      float tip = reach * (cos(angle) + .42 * direction * sin(angle));
      float blur = .018 + .16 * lift;
      float projected = 1. - smoothstep(side * tip - blur, side * tip + blur, u);
      float contact = abs(side * u - reach * cos(angle));
      shadow = lift * (.27 * projected + .31 * exp(-u * 6.) +
                       .39 * exp(-contact / (.025 + .09 * lift)));
    }

    height = z;
    float perspective = 1. / (1. - z * .08);
    gl_Position = vec4(origin + vec2(direction * x, -y) * scale * perspective,
                       -.85 * z, 1.);
  }`,Oi=`
  precision highp float;
  uniform sampler2D source, target;
  uniform float side, direction, frontPair, backPair, single, gutter, time;
  varying vec2 page;
  varying float light, shine, shadow, height;

  float column(float signX, float pair) {
    return .5 + signX * mix(page.x - .5, page.x * .5, pair);
  }
  void main() {
    bool moving = side == 0.;
    bool reverse = moving && !gl_FrontFacing;
    bool next = reverse || side > 0.;
    float face = moving ? (reverse ? -direction : direction) : side * direction;
    float pair = next ? backPair : frontPair;
    vec2 tex = vec2(column(face, pair), page.y);
    vec3 ink = next ? texture2D(target, tex).rgb : texture2D(source, tex).rgb;
    if (single > .5 && reverse) {
      // A single-page preview has no paired verso. Let a little ink show through.
      ink = mix(vec3(.985,.98,.965), texture2D(source, vec2(column(direction, 0.), page.y)).rgb, .09);
    }
    float binding = gutter * (moving ? pair : mix(frontPair, backPair, time));
    float d = page.x;
    float shade = binding * .63 * exp(-d * 58.);
    float glint = binding * .11 * max(0., 1. - abs(d - .056) * 16.);
    vec3 paper = ink * (1. - shadow) * light + shine * (1. - ink);
    paper = mix(paper, vec3(1.), glint) * (1. - shade);
    if (moving) {
      float rim = 1. - smoothstep(.0, .003, min(1. - d, min(page.y, 1. - page.y)));
      paper = mix(paper, vec3(.94), rim * min(1., height * 3.) * .72);
    }
    gl_FragColor = vec4(paper, 1.);
  }`;function Wn(){let t=document.createElement("canvas");t.className="p5book-turn",t.setAttribute("aria-hidden","true");let e=t.getContext("webgl",{antialias:!0,depth:!0});if(!e)return null;let n=e.createProgram();for(let[h,p]of[[e.VERTEX_SHADER,Ri],[e.FRAGMENT_SHADER,Oi]]){let v=e.createShader(h);e.shaderSource(v,p),e.compileShader(v),e.attachShader(n,v),e.deleteShader(v)}if(e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))return console.warn("[p5.book] Page turn unavailable",e.getProgramInfoLog(n),...e.getAttachedShaders(n).map(h=>e.getShaderInfoLog(h))),e.deleteProgram(n),null;e.useProgram(n);let r={};for(let h of["scale","origin","side","time","direction","corner","single","frontPair","backPair","gutter","source","target"])r[h]=e.getUniformLocation(n,h);let i=[],a=[],o=80,s=16;for(let h=0;h<=s;h++)for(let p=0;p<=o;p++)if(i.push(p/o,h/s),p&&h){let v=h*(o+1)+p;a.push(v-o-2,v-o-1,v-1,v-1,v-o-1,v)}e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(i),e.STATIC_DRAW);let u=e.getAttribLocation(n,"uv");e.enableVertexAttribArray(u),e.vertexAttribPointer(u,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),e.STATIC_DRAW),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL);let l=[0,1].map(h=>{e.activeTexture(e.TEXTURE0+h),e.bindTexture(e.TEXTURE_2D,e.createTexture());for(let p of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,p,e.CLAMP_TO_EDGE);return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),{unit:h}}),d=Math.min(2048,e.getParameter(e.MAX_TEXTURE_SIZE));function c(h,p,v,b){let m=Math.min(1,d/Math.max(p.naturalWidth,p.naturalHeight),b*v/p.naturalWidth),P=Math.max(1,Math.round(p.naturalWidth*m));if(h.src===p.src&&h.width===P)return;let y=p;m<1&&(y=document.createElement("canvas"),y.width=P,y.height=Math.max(1,Math.round(p.naturalHeight*m)),y.getContext("2d").drawImage(p,0,0,P,y.height)),e.activeTexture(e.TEXTURE0+h.unit),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,y),h.src=p.src,h.width=P,y!==p&&(y.width=y.height=0)}function f(h,p,v,b,m,P){if(e.isContextLost())throw new Error("WebGL context lost");let y=h.rect,w=p.rect,k=Math.ceil(Math.max(y.width,w.width)*1.12),M=Math.ceil(Math.max(y.height,w.height)*1.16),U=Math.min(devicePixelRatio,2,Math.sqrt(15e5/(k*M))),I=Math.round(k*U),E=Math.round(M*U);(t.width!==I||t.height!==E)&&(t.width=I,t.height=E,e.viewport(0,0,I,E)),Object.assign(t.style,{left:y.left+(y.width-k)/2+"px",top:y.top+(y.height-M)/2+"px",width:k+"px",height:M+"px"}),(l[1].src===h.image.src||l[0].src===p.image.src)&&l.reverse();let D=y.width/(h.pair?2:1),X=w.width/(p.pair?2:1),L=Math.max(D,X);c(l[0],h.image,L*(h.pair?2:1),U),c(l[1],p.image,L*(p.pair?2:1),U),e.uniform1i(r.source,l[0].unit),e.uniform1i(r.target,l[1].unit),e.uniform1f(r.single,+b),e.uniform1f(r.frontPair,+h.pair),e.uniform1f(r.backPair,+p.pair),e.uniform1f(r.direction,v),e.uniform1f(r.corner,m),e.uniform1f(r.gutter,+P),e.frontFace(v>0?e.CW:e.CCW);let H=C=>{e.uniform1f(r.side,C),e.drawElements(e.TRIANGLES,a.length,e.UNSIGNED_SHORT,0)};if(b){let C=Math.round((k-D)*U/2);e.enable(e.SCISSOR_TEST),e.scissor(v>0?C:0,0,I-C,E)}return C=>{let B=C+(p.pair-h.pair)*.3*Math.sin(Math.PI*C),W=D+(X-D)*B,Y=b?-W:(p.pair?0:X*B)-(h.pair?0:D*(1-B));e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.uniform1f(r.time,C),e.uniform2f(r.origin,v*Y/k,0),e.uniform2f(r.scale,2*W/k,2*(y.height+(w.height-y.height)*B)/M),h.pair&&H(-1),(p.pair||b)&&H(1),H(0)}}function g(){t.width=t.height=1;for(let h of l)e.activeTexture(e.TEXTURE0+h.unit),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,null),h.src=null}return{canvas:t,prepare:f,release:g}}var Nn=`:root {
    --p5book-font: monospace;
    --p5book-font-size: 20px;
    --p5book-bg: #ffffff;
    --p5book-toolbar-pad: 12px 20px;
    --p5book-gap: 12px;
    --p5book-thumb-h: 180px;
}

.p5book-viewer {
    position: fixed;
    inset: 0;
    z-index: 99999;
    background: var(--p5book-bg);
    display: flex;
    flex-direction: column;
    font-family: var(--p5book-font);
    font-size: var(--p5book-font-size);
}

.p5book-toolbar {
    display: flex;
    align-items: center;
    gap: var(--p5book-gap);
    padding: var(--p5book-toolbar-pad);
    flex-shrink: 0;
    flex-wrap: wrap;
}

.p5book-toolbar b,
.p5book-toolbar button,
.p5book-toolbar select {
    font-size: var(--p5book-font-size);
}

.p5book-chk-label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-family: var(--p5book-font);
    font-size: var(--p5book-font-size);
    cursor: pointer;
    user-select: none;
}

.p5book-chk-label input[type=checkbox] {
    width: 1em;
    height: 1em;
    cursor: pointer;
}

.p5book-chk-label[hidden] {
    display: none;
}

.p5book-spread {
    position: relative;
}

@media screen {
    /* The paper catches light on either side of the recessed binding. */
    .p5book-show-gutter .p5book-spread::after {
        content: "";
        position: absolute;
        inset: 0 auto 0 50%;
        width: clamp(24px, 18%, 180px);
        transform: translateX(-50%);
        background:
            linear-gradient(to right,
                transparent 22%, rgb(0 0 0 / 5%) 34%,
                rgb(0 0 0 / 17%) 42%, rgb(0 0 0 / 36%) 47%,
                rgb(0 0 0 / 62%) 49.5%, rgb(0 0 0 / 76%) 50%,
                rgb(0 0 0 / 42%) 51%, rgb(0 0 0 / 16%) 55%,
                rgb(0 0 0 / 4%) 61%, transparent 70%),
            linear-gradient(to right,
                transparent, rgb(255 255 255 / 6%) 18%,
                rgb(255 255 255 / 10%) 26%, transparent 48%,
                transparent 50%, rgb(255 255 255 / 16%) 64%,
                rgb(255 255 255 / 8%) 76%, transparent);
        pointer-events: none;
    }
}

.p5book-stage {
    flex: 1;
    overflow: auto;
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
}

.p5book-flipbook {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    padding: 32px;
    margin: auto;
}

.p5book-flipbook img {
    max-height: calc(100vh - 160px);
    max-width: calc(100vw - 80px);
    display: block;
}

.p5book-flip-enabled .p5book-flipbook img {
    cursor: grab;
    touch-action: pan-y pinch-zoom;
    -webkit-user-drag: none;
    user-select: none;
}

.p5book-turning .p5book-flipbook img {
    opacity: 0;
    cursor: grabbing;
}

.p5book-turning .p5book-spread::after {
    visibility: hidden;
}

.p5book-viewer .p5book-turn {
    position: fixed;
    pointer-events: none;
    z-index: 1;
    display: block;
}

@media print {
    .p5book-viewer .p5book-turn { display: none; }
}

.p5book-flipbook-nav {
    display: flex;
    align-items: center;
    gap: 16px;
}

.p5book-flipbook-nav button,
.p5book-flipbook-nav select {
    font-size: var(--p5book-font-size);
}

.p5book-grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: flex-start;
    gap: var(--p5book-gap);
    padding: 32px;
    width: 100%;
    box-sizing: border-box;
}

.p5book-grid-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    cursor: pointer;
}

.p5book-grid-item img {
    height: var(--p5book-thumb-h);
    width: auto;
    display: block;
}

.p5book-grid-item span {
    font-size: calc(var(--p5book-font-size) * 0.75);
}

/* \u2500\u2500 3D viewer \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.p5book-3d-wrap {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.p5book-3d-scene {
    perspective: 1400px;
    flex-shrink: 0;
    cursor: grab;
    user-select: none;
}

.p5book-3d-scene:active {
    cursor: grabbing;
}

.p5book-3d-book {
    position: relative;
    transform-style: preserve-3d;
}

.p5book-3d-face {
    position: absolute;
    top: 0;
    left: 0;
    overflow: hidden;
}

.p5book-3d-face img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: fill;
    pointer-events: none;
    draggable: false;
}

.p5book-3d-shadow {
    background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.35) 0%, transparent 70%);
    height: 24px;
    margin-top: 20px;
    border-radius: 50%;
    flex-shrink: 0;
}

/* info panel \u2014 bottom left, no border, transparent */
.p5book-3d-info {
    position: absolute;
    bottom: 0;
    left: 0;
    padding: 16px 20px;
    font-family: system-ui, sans-serif;
    font-size: 12px;
    line-height: 1.9;
    opacity: 0.45;
    pointer-events: auto;
    user-select: text;
}

.p5book-3d-info dl {
    margin: 0;
    display: grid;
    grid-template-columns: auto auto;
    column-gap: 12px;
}

.p5book-3d-info dt {
    font-weight: 600;
    grid-column: 1;
}

.p5book-3d-info dd {
    margin: 0;
    grid-column: 2;
}

/* controls panel \u2014 bottom right */
.p5book-3d-ctrl {
    position: absolute;
    bottom: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 16px 20px;
    font-family: system-ui, sans-serif;
    font-size: 13px;
    background: var(--p5book-bg);
    border-top: 1px solid rgba(0, 0, 0, 0.1);
    border-left: 1px solid rgba(0, 0, 0, 0.1);
    pointer-events: auto;
    min-width: 220px;
}

.p5book-3d-ctrl-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.p5book-3d-ctrl-group-title {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    opacity: 0.4;
    font-weight: 600;
}

.p5book-3d-ctrl-row {
    display: flex;
    align-items: center;
    gap: 10px;
}

.p5book-3d-ctrl-row label {
    flex: 1;
    opacity: 0.7;
    white-space: nowrap;
}

.p5book-3d-ctrl-row input[type=range] {
    flex: 2;
    cursor: pointer;
    min-width: 0;
}

.p5book-3d-ctrl-row input[type=color] {
    width: 28px;
    height: 22px;
    padding: 0;
    border: 1px solid rgba(0, 0, 0, 0.2);
    border-radius: 3px;
    cursor: pointer;
    flex-shrink: 0;
}

.p5book-3d-ctrl-row span.p5b-val {
    font-size: 11px;
    opacity: 0.45;
    width: 34px;
    text-align: right;
    flex-shrink: 0;
}

.p5book-3d-dir {
    display: flex;
    gap: 6px;
}

.p5book-3d-dir button {
    flex: 1;
    font-family: system-ui, sans-serif;
    font-size: 13px;
    padding: 3px 0;
    cursor: pointer;
    border: 1px solid rgba(0, 0, 0, 0.2);
    background: none;
}

.p5book-3d-dir button.active {
    background: #000;
    color: #fff;
    border-color: #000;
}

/* \u2500\u2500 shortcuts dialog \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
#p5book-shortcuts-dialog {
    border: 1px solid rgba(0, 0, 0, 0.15);
    border-radius: 8px;
    padding: 24px 28px;
    font-family: var(--p5book-font);
    font-size: calc(var(--p5book-font-size) * 0.85);
    background: var(--p5book-bg);
    max-width: min(480px, 90vw);
}

#p5book-shortcuts-dialog::backdrop {
    background: rgba(0, 0, 0, 0.35);
}

#p5book-shortcuts-dialog h3 {
    margin: 0 0 14px;
    font-size: var(--p5book-font-size);
}

#p5book-shortcuts-dialog table {
    border-collapse: collapse;
    width: 100%;
}

#p5book-shortcuts-dialog td {
    padding: 5px 12px 5px 0;
}

#p5book-shortcuts-dialog kbd {
    display: inline-block;
    padding: 1px 6px;
    border: 1px solid rgba(0, 0, 0, 0.25);
    border-radius: 3px;
    font-size: 0.9em;
}

/* \u2500\u2500 responsive \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
@media (max-width: 640px) {
    :root {
        --p5book-font-size: 15px;
        --p5book-toolbar-pad: 8px 12px;
        --p5book-gap: 6px;
        --p5book-thumb-h: 120px;
    }

    .p5book-flipbook {
        padding-inline: 12px;
    }

    .p5book-flipbook img {
        max-height: calc(100vh - 200px);
        max-width: calc(100vw - 24px);
    }

    .p5book-3d-ctrl {
        min-width: 160px;
        font-size: 11px;
    }
}
button.p5book-grid-item {
    background: transparent;
    border: 0;
    padding: 0;
    font: inherit;
    color: inherit;
}
.p5book-grid-item:disabled { cursor: default; color: #777; }
.p5book-grid-item:disabled::before {
    content: "";
    height: var(--p5book-thumb-h);
    aspect-ratio: var(--page-ratio);
    background: #efefef;
}
.p5book-render-status { font-size: 0.75em; font-variant-numeric: tabular-nums; }
`;function rn(t,e=!1){if(t._viewerShown)return;t._viewerShown=!0,t._removeProgressUI();let n=t._bleed>0,r=e?[]:t._buildViewItems(n),i=e?t.totalPages:t._rawCanvases.length,a=t._viewSpread&&i>=2&&i%2===0,o=a?i/2+1:i,s=x=>a&&x>0&&x<o-1,u=0,l=0,d=t._viewerMode||"flipbook";if(!document.getElementById("p5book-styles")){let x=document.createElement("style");x.id="p5book-styles",x.textContent=Nn,document.head.appendChild(x)}let c=document.createElement("div");c.className="p5book-viewer",t._rtl&&c.setAttribute("dir","rtl"),c.innerHTML=`
    <dialog id="p5book-shortcuts-dialog">
      <h3>Keyboard shortcuts</h3>
      <table>
        <tr><td><kbd>${t._rtl?"\u2192":"\u2190"}</kbd> / <kbd>${t._rtl?"\u2190":"\u2192"}</kbd></td><td>Previous / Next page</td></tr>
        <tr><td><kbd>[</kbd></td><td>First page</td></tr>
        <tr><td><kbd>]</kbd></td><td>Last page</td></tr>
        <tr><td><kbd>?</kbd></td><td>Toggle this dialog</td></tr>
      </table>
      <form method="dialog" style="margin-top:16px;text-align:right">
        <button>Close</button>
      </form>
    </dialog>
    <div class="p5book-toolbar">
      <b>p5.book</b>
      <select id="p5book-mode-sel">
        <option value="flipbook">flipbook</option>
        <option value="grid">grid</option>
        <option value="3d">3d viewer</option>
      </select>
      ${t._bleed>0?'<label class="p5book-chk-label"><input type="checkbox" id="p5book-chk-bleed" checked> bleed</label>':""}
      ${a&&o>2?'<label class="p5book-chk-label" title="Show a shaded fold between facing pages in preview only"><input type="checkbox" id="p5book-chk-gutter" checked> gutter</label>':""}
      ${o>1?'<label class="p5book-chk-label" title="Animate page turns. Click a page or drag from its edge."><input type="checkbox" id="p5book-chk-flip"> flip</label>':""}
      <span style="flex:1"></span>
      <select id="p5book-dl-sel">
        <option value="pdf-all">PDF (all pages)</option>
        <option value="pdf-no-cover">PDF (no cover)</option>
        <option value="cover-wrap">Only Cover PDF</option>
        ${t._saddleStitch?'<option value="saddle">Saddle Stitch</option>':""}
        <option value="frames-png">Frames (PNG)</option>
        <option value="frames-jpg">Frames (JPG)</option>
      </select>
      <button id="p5book-btn-download">download</button>
      <button id="p5book-btn-print">print</button>
      <button id="p5book-btn-help" title="Keyboard shortcuts" style="padding:0 10px;">?</button>
    </div>
    <div class="p5book-stage" id="p5book-stage"></div>
  `,document.body.appendChild(c);let f=c.querySelector("#p5book-stage"),g=c.querySelector("#p5book-chk-gutter");if(g){let x=()=>f.classList.toggle("p5book-show-gutter",g.checked);g.addEventListener("change",x),x()}function h(x,_){if(!s(_))return x;let S=document.createElement("span");return S.className="p5book-spread",S.append(x),S}let p=t._rtl?"&rarr;":"&larr;",v=t._rtl?"&larr;":"&rarr;",b=(x=new Image)=>{L&&(cancelAnimationFrame(L),L=null);let _=r[l];if(!_){f.textContent="Rendering the first page\u2026";return}f.innerHTML=`
      <div class="p5book-flipbook">
        <div class="p5book-flipbook-nav">
          <button id="p5book-prev" ${l===0?"disabled":""}>${p}</button>
          <select id="p5book-page-select">
            ${r.map((S,O)=>`<option value="${O}"${O===l?" selected":""}>${S.label}</option>`).join("")}
          </select>
          <button id="p5book-next" ${l===r.length-1?"disabled":""}>${v}</button>
        </div>
      </div>
    `,x.src||(x.src=_.src),f.firstElementChild.prepend(h(x,l)),f.querySelector("#p5book-prev").addEventListener("click",()=>I(-1)),f.querySelector("#p5book-next").addEventListener("click",()=>I(1)),f.querySelector("#p5book-page-select").addEventListener("change",S=>{let O=Number(S.target.value);M(),Math.abs(O-l)===1?I(O-l):(l=O,b())})},m=c.querySelector("#p5book-chk-flip"),P=matchMedia("(prefers-reduced-motion: reduce)"),y,w,k;function M(x=!1){if(k=null,!w)return;let _=w;if(w=null,cancelAnimationFrame(_.frame),y.canvas.remove(),f.classList.remove("p5book-turning"),x)l=_.index,b(_.image);else{let S=f.querySelector("#p5book-page-select");S&&(S.value=l)}}function U(){M(),m.checked||y?.release(),m.checked&&d==="flipbook"&&!y&&(y=Wn(),y?y.canvas.addEventListener("webglcontextlost",()=>{M(),y=null,m.checked=!1,U()}):(m.checked=!1,m.disabled=!0,m.parentElement.title="Page turns require WebGL")),f.classList.toggle("p5book-flip-enabled",m.checked)}m&&(m.checked=t._flipAnimation&&!P.matches,m.addEventListener("change",U),P.addEventListener("change",()=>{P.matches&&(m.checked=!1,U())}),g?.addEventListener("change",()=>M()),window.addEventListener("resize",()=>M()),f.addEventListener("scroll",()=>{w?.draw&&(y.canvas.style.transform=`translate(${w.left-f.scrollLeft}px, ${w.top-f.scrollTop}px)`)}));function I(x,_=null){w&&M(w.goal===1);let S=l+x;if(!r[S])return;if(!m?.checked){l=S,b();return}let O=f.querySelector(".p5book-flipbook img"),q=new Image;q.src=r[S].src;let A=w={index:S,image:q,progress:0,goal:_?null:1},G=_?.corner??.85;Promise.all([O.decode(),q.decode()]).then(()=>{if(w!==A)return;let Q=O.getBoundingClientRect();q.style.cssText="position:fixed; top:0; left:0; visibility:hidden",O.closest(".p5book-flipbook").append(q);let{width:N,height:V}=q.getBoundingClientRect();q.remove(),q.removeAttribute("style");let Z={image:O,rect:Q,pair:s(l)},fe={image:q,rect:{width:N,height:V,left:Q.left,top:Q.top},pair:s(S)},re=!Z.pair&&!fe.pair,j=re&&x<0,se=(t._rtl?-1:1)*(re?1:x),jt=y.prepare(j?fe:Z,j?Z:fe,se,re,G,!!g?.checked);A.draw=$e=>jt(j?1-$e:$e),A.left=f.scrollLeft,A.top=f.scrollTop,y.canvas.style.transform="",f.append(y.canvas),f.classList.add("p5book-turning"),A.draw(A.progress),A.goal!==null&&E(A.goal)}).catch(Q=>{w===A&&(console.warn("[p5.book] Skipping page animation",Q),M(A.goal===1))})}function E(x){let _=w;if(_.goal=x,!_.draw)return;cancelAnimationFrame(_.frame);let S=_.progress,O=t._flipDuration*Math.sqrt(Math.abs(x-S)),q=performance.now();function A(G){if(w!==_)return;let Q=O?Math.max(0,(G-q)/O):1;if(Q>=1)return M(x===1);let N=Q*Q*(3-2*Q);_.progress=S+(x-S)*N,_.draw(_.progress),_.frame=requestAnimationFrame(A)}_.frame=requestAnimationFrame(A)}f.addEventListener("pointerdown",x=>{if(!m?.checked||d!=="flipbook"||w||!x.isPrimary||x.button!==0||!x.target.matches(".p5book-flipbook img"))return;let _=x.target.getBoundingClientRect(),S=(x.clientX-_.left)/_.width;k={id:x.pointerId,x:x.clientX,width:_.width,corner:Math.max(-1,Math.min(1,2*(x.clientY-_.top)/_.height-1)),delta:(S>.5?1:-1)*(t._rtl?-1:1),time:x.timeStamp},f.setPointerCapture(x.pointerId),x.preventDefault()}),f.addEventListener("pointermove",x=>{if(k?.id!==x.pointerId)return;let _=(k.x-x.clientX)*(t._rtl?-1:1);if(!w){if(Math.abs(_)<5)return;if(k.delta=Math.sign(_),I(k.delta,k),!w){k=null;return}}if(w.progress=Math.min(1,Math.max(0,_*k.delta/k.width)),w.draw&&!w.frame){let S=w;S.frame=requestAnimationFrame(()=>{S.frame=null,S.draw(S.progress)})}}),f.addEventListener("pointerup",x=>{if(k?.id!==x.pointerId)return;let{delta:_,time:S}=k;if(k=null,!w)I(s(l)?_:l===0?1:l===o-1?-1:_);else{let O=x.timeStamp-S<270&&w.progress>.065;E(O||w.progress>.32?1:0)}}),f.addEventListener("lostpointercapture",x=>{k?.id===x.pointerId&&M()});let D=()=>{L&&(cancelAnimationFrame(L),L=null);let x=document.createElement("div");x.className="p5book-grid";for(let _=0;_<(e?o:r.length);_++){let S=document.createElement("button");S.className="p5book-grid-item",S.type="button",S.dataset.i=_,S.innerHTML="<span></span>",x.appendChild(S),X(S,_)}x.addEventListener("click",_=>{let S=_.target.closest(".p5book-grid-item");!S||S.disabled||(u=f.scrollTop,l=Number(S.dataset.i),B("flipbook"))}),f.replaceChildren(x),f.scrollTop=u};function X(x,_){let S=r[_],O=s(_),q=O?`pp. ${2*_}\u2013${2*_+1}`:String(_===o-1?i:_+1);x.disabled=!S,x.lastElementChild.textContent=S?.label??q;let A=O?2*(t.bleedWidth-t._bleed):t.bleedWidth;if(e&&x.style.setProperty("--page-ratio",A/t.bleedHeight),!S)return;let G=new Image;G.loading="lazy",G.decoding="async",G.alt="",e&&(G.style.aspectRatio="var(--page-ratio)"),G.src=S.thumbnail||S.src,x.prepend(h(G,_))}let L=null,H=()=>{L&&(cancelAnimationFrame(L),L=null);let x=t._trimH*(ue[t._unit]||25.4),_=t._trimW*(ue[t._unit]||25.4),S=t._spineThicknessMM??Math.max(3,Math.ceil((t.totalPages||1)/2)*t._pageThickMM+2),O=Math.min(window.innerHeight-100,Math.max(300,Math.round((window.innerWidth-300)*x/_))),q=Math.round(O*_/x),A=Math.max(8,Math.round(O*S/x)),G=r[0].src,Q=r[r.length-1].src,N;if(t._spineGfx)N=t._spineGfx.canvas.toDataURL("image/png");else{let F=document.createElement("canvas");F.width=Math.max(60,A*4),F.height=O;let $=F.getContext("2d"),he=$.createLinearGradient(0,0,F.width,0);he.addColorStop(0,"#1a1a1a"),he.addColorStop(1,"#333"),$.fillStyle=he,$.fillRect(0,0,F.width,F.height);let Ce=t._filename.replace(/\.pdf$/i,""),we=Math.min(14,Math.max(8,A*.45));$.save(),$.translate(F.width/2,F.height/2),$.rotate(Math.PI/2),$.fillStyle="#999",$.font=`${we*4}px monospace`,$.textAlign="center",$.textBaseline="middle",$.fillText(Ce,0,0),$.restore(),N=F.toDataURL()}let V=A/2,[Z,fe,re]=t._3dColors.edge,j=new Map,se=(F,$,he,Ce="x")=>{let we=`${F}x${$}:${he}:${Ce}`;if(j.has(we))return j.get(we);let Ue=Math.round(window.devicePixelRatio||1),le=document.createElement("canvas");le.width=F*Ue,le.height=$*Ue;let ge=le.getContext("2d");ge.fillStyle=he,ge.fillRect(0,0,le.width,le.height);let Ve=Math.max(1,Ue),Rn=Math.max(3,Math.round(4*Ue));if(ge.fillStyle="rgba(220,220,220,0.6)",Ce==="y")for(let Se=0;Se<le.height;Se+=Ve+Rn)ge.fillRect(0,Se,le.width,Ve);else for(let Se=0;Se<le.width;Se+=Ve+Rn)ge.fillRect(Se,0,Ve,le.height);let On=le.toDataURL();return j.set(we,On),On},jt=se(q,A,fe,"y"),$e=se(q,A,re,"y"),Pi=se(A,O,Z,"x");f.innerHTML=`
      <div class="p5book-3d-wrap" id="p5book-3d-wrap">
        <div style="display:flex;flex-direction:column;align-items:center;pointer-events:none;">
          <div class="p5book-3d-scene" id="p5book-3d-scene" style="pointer-events:auto;">
            <div class="p5book-3d-book" id="p5book-3d-book"
              style="width:${q}px;height:${O}px;">
              <!-- front cover -->
              <div class="p5book-3d-face" style="width:${q}px;height:${O}px;
                transform:translateZ(${V}px);">
                <img src="${G}" draggable="false">
              </div>
              <!-- back cover -->
              <div class="p5book-3d-face" style="width:${q}px;height:${O}px;
                transform:rotateY(180deg) translateZ(${V}px);">
                <img src="${Q}" draggable="false">
              </div>
              <!-- spine -->
              <div class="p5book-3d-face" style="width:${A}px;height:${O}px;
                transform:translateX(-${V}px) rotateY(-90deg);">
                <img src="${N}" draggable="false">
              </div>
              <!-- inner edge (right side) \u2014 page stack texture -->
              <div class="p5book-3d-face p5book-3d-edge" style="width:${A}px;height:${O}px;
                transform:translateX(${q-V}px) rotateY(90deg);">
                <img src="${Pi}" draggable="false">
              </div>
              <!-- top edge \u2014 page stack texture -->
              <div class="p5book-3d-face p5book-3d-edge" style="width:${q}px;height:${A}px;
                transform:translateY(-${V}px) rotateX(-90deg);">
                <img src="${jt}" class="p5book-3d-pages p5book-3d-top" draggable="false">
              </div>
              <!-- bottom edge \u2014 page stack texture -->
              <div class="p5book-3d-face p5book-3d-edge" style="width:${q}px;height:${A}px;
                transform:translateY(${O-V}px) rotateX(90deg);">
                <img src="${$e}" class="p5book-3d-pages p5book-3d-bot" draggable="false">
              </div>
            </div>
          </div>
          <div class="p5book-3d-shadow" id="p5book-3d-shadow"
            style="width:${Math.round(q*.7)}px;"></div>
        </div>
        <div class="p5book-3d-info">
          <dl>
            <dt>trim</dt><dd>${_.toFixed(1)} \xD7 ${x.toFixed(1)} mm</dd>
            <dt></dt><dd>${t._trimW} \xD7 ${t._trimH} ${t._unit}</dd>
            <dt>bleed</dt><dd>${t._bleed>0?`${t._bleed} ${t._unit}`:"none"}</dd>
            ${t._dpi?`<dt>dpi</dt><dd>${t._dpi}</dd>`:""}
            <dt>direction</dt><dd>${t._rtl?"right \u2192 left":"left \u2192 right"}</dd>
            <dt>pages</dt><dd>${t.totalPages||"?"}</dd>
            <dt>spine</dt><dd>${S.toFixed(1)} mm (${t._pageThickMM.toFixed(3)} mm/leaf)</dd>
          </dl>
        </div>
        <div class="p5book-3d-ctrl" id="p5book-3d-ctrl">
          <div class="p5book-3d-ctrl-group">
            <div class="p5book-3d-ctrl-group-title">view</div>
            <div class="p5book-3d-ctrl-row">
              <label>size</label>
              <input type="range" id="p5b-size" min="30" max="150" value="73">
              <span class="p5b-val" id="p5b-size-val">73%</span>
            </div>
          </div>
          <div class="p5book-3d-ctrl-group">
            <div class="p5book-3d-ctrl-group-title">spin</div>
            <div class="p5book-3d-ctrl-row">
              <label>speed</label>
              <input type="range" id="p5b-speed" min="0" max="200" value="40">
              <span class="p5b-val" id="p5b-speed-val">40</span>
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>tilt</label>
              <input type="range" id="p5b-tilt" min="-45" max="45" value="-8">
              <span class="p5b-val" id="p5b-tilt-val">\u22128\xB0</span>
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>direction</label>
              <div class="p5book-3d-dir">
                <button id="p5b-dir-cw" class="active">\u21BB CW</button>
                <button id="p5b-dir-ccw">\u21BA CCW</button>
              </div>
            </div>
          </div>
          <div class="p5book-3d-ctrl-group" id="p5b-colors-group"${t._3dHideColors?' style="display:none"':""}>
            <div class="p5book-3d-ctrl-group-title">colors</div>
            <div class="p5book-3d-ctrl-row">
              <label>background</label>
              <input type="color" id="p5b-bg" value="${t._3dColors.bg||"#e8e8e8"}">
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>fore-edge</label>
              <input type="color" id="p5b-edge-r" value="${t._3dColors.edge[0]}">
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>top edge</label>
              <input type="color" id="p5b-edge-t" value="${t._3dColors.edge[1]}">
            </div>
            <div class="p5book-3d-ctrl-row">
              <label>bottom edge</label>
              <input type="color" id="p5b-edge-b" value="${t._3dColors.edge[2]}">
            </div>
          </div>
          <button id="p5b-exit" style="display:none;">back</button>
        </div>
      </div>
    `;let Ci=f.querySelector("#p5book-3d-book"),Fn=f.querySelector("#p5book-3d-scene"),An=f.querySelector("#p5book-3d-wrap"),Qt=f.querySelector("#p5book-3d-shadow"),ke=-25,oe=-8,be=40,Te=.73,Zt=1,Ee=!0,Pe=()=>{if(Ci.style.transform=`rotateX(${oe}deg) rotateY(${ke}deg)`,Fn.style.transform=`scale(${Te})`,Qt){let F=Math.sin(ke*Math.PI/180),$=Math.cos(oe*Math.PI/180),he=Math.round(F*q*.08);Qt.style.transform=`translateX(${he}px) scaleX(${Math.max(.3,Math.abs($)).toFixed(3)})`,Qt.style.opacity=(.25+Math.abs(Math.sin(oe*Math.PI/180))*.3).toFixed(3)}};Pe();let Tn=()=>{Ee&&(ke+=be*.005*Zt,Pe()),L=requestAnimationFrame(Tn)};L=requestAnimationFrame(Tn);let Jt=!1,Kt=0,en=0,Dn=!1,Ge=Fn;Ge.addEventListener("pointerdown",F=>{Jt=!0,Kt=F.clientX,en=F.clientY,Dn=Ee,Ee=!1,Ge.setPointerCapture(F.pointerId)}),Ge.addEventListener("pointermove",F=>{Jt&&(ke+=(F.clientX-Kt)*.5,oe-=(F.clientY-en)*.3,oe=Math.max(-45,Math.min(45,oe)),Kt=F.clientX,en=F.clientY,Pe())}),Ge.addEventListener("pointerup",()=>{Jt=!1,Ee=Dn});let De=f.querySelector("#p5b-size"),He=f.querySelector("#p5b-speed"),Xe=f.querySelector("#p5b-tilt");De.addEventListener("input",F=>{Te=parseFloat(F.target.value)/100,f.querySelector("#p5b-size-val").textContent=F.target.value+"%",Pe()}),He.addEventListener("input",F=>{be=parseFloat(F.target.value),Ee=be>0,f.querySelector("#p5b-speed-val").textContent=F.target.value}),Xe.addEventListener("input",F=>{oe=parseFloat(F.target.value),f.querySelector("#p5b-tilt-val").textContent=(oe>=0?"+":"")+oe+"\xB0",Pe()});let Re=f.querySelector("#p5b-dir-cw"),Oe=f.querySelector("#p5b-dir-ccw");Re.addEventListener("click",()=>{Zt=1,Re.classList.add("active"),Oe.classList.remove("active")}),Oe.addEventListener("click",()=>{Zt=-1,Oe.classList.add("active"),Re.classList.remove("active")}),An.style.background=t._3dColors.bg||"transparent",f.querySelector("#p5b-bg").addEventListener("input",F=>{An.style.background=F.target.value});let tn=()=>{let F=f.querySelector("#p5b-edge-r")?.value||Z,$=f.querySelector("#p5b-edge-t")?.value||fe,he=f.querySelector("#p5b-edge-b")?.value||re;j.delete(`${q}x${A}:${$}:y`),j.delete(`${q}x${A}:${he}:y`),j.delete(`${A}x${O}:${F}:x`);let Ce=se(q,A,$,"y"),we=se(q,A,he,"y"),Ue=se(A,O,F,"x");f.querySelectorAll(".p5book-3d-top").forEach(ge=>ge.src=Ce),f.querySelectorAll(".p5book-3d-bot").forEach(ge=>ge.src=we);let le=f.querySelector(".p5book-3d-edge img:not(.p5book-3d-pages)");le&&(le.src=Ue)};f.querySelector("#p5b-edge-r")?.addEventListener("input",tn),f.querySelector("#p5b-edge-t")?.addEventListener("input",tn),f.querySelector("#p5b-edge-b")?.addEventListener("input",tn);let Ye=()=>{try{let F={mode:d,current:l,rotY:Math.round(ke*10)/10,rotX:oe,sizeScale:Te,spinSpeed:be};history.replaceState(null,"","#p5book="+btoa(JSON.stringify(F)))}catch{}};(()=>{try{let F=location.hash.replace(/^#p5book=/,"");if(!F)return;let $=JSON.parse(atob(F));typeof $.rotY=="number"&&(ke=$.rotY),typeof $.rotX=="number"&&(oe=$.rotX,Xe.value=oe,f.querySelector("#p5b-tilt-val").textContent=(oe>=0?"+":"")+oe+"\xB0"),typeof $.sizeScale=="number"&&(Te=$.sizeScale,De.value=Math.round(Te*100),f.querySelector("#p5b-size-val").textContent=`${De.value}%`),typeof $.spinSpeed=="number"&&(be=$.spinSpeed,Ee=be>0,He.value=be,f.querySelector("#p5b-speed-val").textContent=be),Pe()}catch{}})(),[De,He,Xe].forEach(F=>F.addEventListener("change",Ye)),[Re,Oe].forEach(F=>F.addEventListener("click",Ye)),[De,He,Xe].forEach(F=>F.addEventListener("change",Ye)),[Re,Oe].forEach(F=>F.addEventListener("click",Ye)),f.querySelector("#p5b-exit").addEventListener("click",()=>B("flipbook"))},C=c.querySelector(".p5book-toolbar"),B=x=>{M(),d=x,m&&(m.parentElement.hidden=d!=="flipbook",d==="flipbook"?U():y?.release()),g&&(g.parentElement.hidden=d==="3d");let _=c.querySelector("#p5book-mode-sel");_&&(_.value=d),d==="flipbook"?b():d==="grid"?D():H()};if(c.querySelector("#p5book-mode-sel").addEventListener("change",x=>B(x.target.value)),t._bleed>0){let x=c.querySelector("#p5book-chk-bleed");x.addEventListener("change",()=>{M(),n=x.checked,r=t._buildViewItems(n),l>=r.length&&(l=0),d==="flipbook"?b():d==="grid"?D():H()})}let W=c.querySelector("#p5book-btn-download");W.addEventListener("click",async()=>{let _=c.querySelector("#p5book-dl-sel")?.value;if(_==="pdf-all"||_==="pdf-no-cover"){W.disabled=!0,W.textContent="preparing PDF\u2026",t._onExportProgress=(S,O)=>{W.textContent=`PDF ${S}/${O}`};try{await(_==="pdf-all"?t.saveAllPages():t.saveNoCover())}finally{t._onExportProgress=null,W.disabled=!1,W.textContent="download"}}else _==="cover-wrap"?t.saveCover():_==="saddle"?t.saveSaddleStitch():_==="frames-png"?t.exportFrames("png"):_==="frames-jpg"?t.exportFrames("jpeg"):t.saveAllPages()});let Y=c.querySelector("#p5book-btn-print");Y.addEventListener("click",async()=>{try{let _=c.querySelector("#p5book-dl-sel")?.value||"pdf-all";if(_==="pdf-all"&&!t._exportSpread&&t._printPages.some(Boolean)){if(document.getElementById("p5book-paper"))return;Y.disabled=!0;try{await Bn(t,ue[t._unit],(j,se)=>{Y.textContent=`preparing PDF ${j}/${se}`})}finally{Y.textContent="print",Y.disabled=!1}return}let S;_==="pdf-all"?S=t._buildAllPagesPDF():_==="pdf-no-cover"?S=t._buildNoCoverPDF():_==="cover-wrap"?S=t._buildCoverPDF():_==="saddle"?S=t._buildSaddleStitchPDF():S=t._buildAllPagesPDF();let O=(t._filename||"p5-book.pdf").replace(/\.pdf$/i,""),q=_==="pdf-no-cover"?`${O}-no-cover.pdf`:_==="cover-wrap"?`${O}-cover.pdf`:_==="saddle"?`${O}-saddle-stitch.pdf`:`${O}.pdf`,A=`[p5.book] Your browser couldn't open the print dialog here.

This can happen in sandboxed/embedded previews.

Try this:
1) Click Download -> PDF
2) Open the downloaded file
3) Print from your PDF viewer

If you want the print button to open the dialog directly, run your sketch locally (localhost).`,G=S.output("blob"),Q=URL.createObjectURL(G),N=document.createElement("iframe");N.style.position="fixed",N.style.width="0",N.style.height="0",N.style.border="0",N.style.opacity="0",N.setAttribute("aria-hidden","true"),N.src=Q,document.body.appendChild(N);let V=!1,Z=0,fe=()=>{if(!V){V=!0,Z&&window.clearTimeout(Z);try{N.remove()}finally{URL.revokeObjectURL(Q)}}},re=()=>{if(V)return;fe();let j=!1;try{S.save(q),j=!0}catch{}alert(j?`${A} Downloaded the PDF instead.`:A)};N.addEventListener("error",()=>{re()},{once:!0}),Z=window.setTimeout(()=>{re()},4e3),N.addEventListener("load",()=>{if(V)return;Z&&(window.clearTimeout(Z),Z=0);let j=N.contentWindow;if(!j){re();return}let se=!1;try{j.addEventListener("afterprint",()=>{se=!0,fe()},{once:!0})}catch{}window.setTimeout(()=>{if(!V){try{j.focus(),j.print()}catch{re();return}window.setTimeout(()=>{se||fe()},3e4)}},350)},{once:!0})}catch(x){alert(x.message)}});let K=c.querySelector("#p5book-shortcuts-dialog");if(c.querySelector("#p5book-btn-help").addEventListener("click",()=>{K&&K.showModal?.()}),document.addEventListener("keydown",x=>{if(["INPUT","SELECT","TEXTAREA"].includes(document.activeElement?.tagName)&&document.activeElement.type!=="checkbox"||K.open)return;if(x.key==="?"||x.key==="/"){K&&K.showModal?.();return}if(d!=="flipbook")return;let _=t._rtl?"ArrowRight":"ArrowLeft",S=t._rtl?"ArrowLeft":"ArrowRight";x.key===_||x.key===S?(x.preventDefault(),I(x.key===_?-1:1)):(x.key==="["||x.key==="]")&&r.length&&(M(),l=x.key==="["?0:r.length-1,b())}),e){let x=!1,_=()=>{x=!0};c.addEventListener("click",_,{once:!0}),c.addEventListener("change",_,{once:!0});let S=document.createElement("span");S.className="p5book-render-status",C.querySelector("b").after(S);let O=C.querySelector('option[value="flipbook"]'),q=C.querySelectorAll('#p5book-btn-download, #p5book-btn-print, #p5book-dl-sel, #p5book-chk-bleed, option[value="3d"]');q.forEach(A=>A.disabled=!0),O.disabled=!0,t._refreshGrid=()=>{let A=t._pagesProcessed;S.textContent=`${A} / ${t.totalPages} pages`;let G=A-1;if(a&&G%2===1&&A<t.totalPages)return;let Q=a&&G>0&&A<t.totalPages,N=r.length,V;if(Q){let[Z,fe]=t._rtl?[G,G-1]:[G-1,G],re=t._makeSpreadCanvas(t._rawCanvases[Z],t._rawCanvases[fe]);V={src:re.toDataURL(t._imageType==="png"?"image/png":"image/jpeg",t._jpegQuality),label:`pp. ${G}\u2013${A}`},re.width=re.height=0}else V={src:t._pageImages[G],thumbnail:t._thumbnails[G],label:a?G?"back cover":"cover":String(A)};r.push(V),O.disabled=!1,d==="grid"?X(f.firstElementChild.children[N],N):N===0?b():(c.querySelector("#p5book-page-select").add(new Option(V.label,N)),c.querySelector("#p5book-next").disabled=l===N),A===t.totalPages&&(e=!1,q.forEach(Z=>Z.disabled=!1),t._refreshGrid=null,c.removeEventListener("click",_),c.removeEventListener("change",_),t._viewerMode==="3d"&&!x&&l===0&&B("3d"))},S.textContent=`0 / ${t.totalPages} pages`}B(e&&t._viewerMode==="3d"?"flipbook":t._viewerMode||"flipbook")}function je(t,e){return t==null||e==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function qi(t,e){return t==null||e==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function $n(t){let e,n,r;t.length!==2?(e=je,n=(s,u)=>je(t(s),u),r=(s,u)=>t(s)-u):(e=t===je||t===qi?t:zi,n=t,r=t);function i(s,u,l=0,d=s.length){if(l<d){if(e(u,u)!==0)return d;do{let c=l+d>>>1;n(s[c],u)<0?l=c+1:d=c}while(l<d)}return l}function a(s,u,l=0,d=s.length){if(l<d){if(e(u,u)!==0)return d;do{let c=l+d>>>1;n(s[c],u)<=0?l=c+1:d=c}while(l<d)}return l}function o(s,u,l=0,d=s.length){let c=i(s,u,l,d-1);return c>l&&r(s[c-1],u)>-r(s[c],u)?c-1:c}return{left:i,center:o,right:a}}function zi(){return 0}function Bi(t){return t===null?NaN:+t}var Gn=$n(je),Fs=Gn.right,As=Gn.left,Ts=$n(Bi).center;var Wi=Hn(Xn),Ds=Hn(Ni);function Hn(t){return function(e,n,r=n){if(!((n=+n)>=0))throw new RangeError("invalid rx");if(!((r=+r)>=0))throw new RangeError("invalid ry");let{data:i,width:a,height:o}=e;if(!((a=Math.floor(a))>=0))throw new RangeError("invalid width");if(!((o=Math.floor(o!==void 0?o:i.length/a))>=0))throw new RangeError("invalid height");if(!a||!o||!n&&!r)return e;let s=n&&t(n),u=r&&t(r),l=i.slice();return s&&u?(Ie(s,l,i,a,o),Ie(s,i,l,a,o),Ie(s,l,i,a,o),Fe(u,i,l,a,o),Fe(u,l,i,a,o),Fe(u,i,l,a,o)):s?(Ie(s,i,l,a,o),Ie(s,l,i,a,o),Ie(s,i,l,a,o)):u&&(Fe(u,i,l,a,o),Fe(u,l,i,a,o),Fe(u,i,l,a,o)),e}}function Ie(t,e,n,r,i){for(let a=0,o=r*i;a<o;)t(e,n,a,a+=r,1)}function Fe(t,e,n,r,i){for(let a=0,o=r*i;a<r;++a)t(e,n,a,a+o,r)}function Ni(t){let e=Xn(t);return(n,r,i,a,o)=>{i<<=2,a<<=2,o<<=2,e(n,r,i+0,a+0,o),e(n,r,i+1,a+1,o),e(n,r,i+2,a+2,o),e(n,r,i+3,a+3,o)}}function Xn(t){let e=Math.floor(t);if(e===t)return $i(t);let n=t-e,r=2*t+1;return(i,a,o,s,u)=>{if(!((s-=u)>=o))return;let l=e*a[o],d=u*e,c=d+u;for(let f=o,g=o+d;f<g;f+=u)l+=a[Math.min(s,f)];for(let f=o,g=s;f<=g;f+=u)l+=a[Math.min(s,f+d)],i[f]=(l+n*(a[Math.max(o,f-c)]+a[Math.min(s,f+c)]))/r,l-=a[Math.max(o,f-d)]}}function $i(t){let e=2*t+1;return(n,r,i,a,o)=>{if(!((a-=o)>=i))return;let s=t*r[i],u=o*t;for(let l=i,d=i+u;l<d;l+=o)s+=r[Math.min(a,l)];for(let l=i,d=a;l<=d;l+=o)s+=r[Math.min(a,l+u)],n[l]=s/e,s-=r[Math.max(i,l-u)]}}function Gi(t,e){let n=0;if(e===void 0)for(let r of t)r!=null&&(r=+r)>=r&&++n;else{let r=-1;for(let i of t)(i=e(i,++r,t))!=null&&(i=+i)>=i&&++n}return n}function Yn(t,e){let n,r;if(e===void 0)for(let i of t)i!=null&&(n===void 0?i>=i&&(n=r=i):(n>i&&(n=i),r<i&&(r=i)));else{let i=-1;for(let a of t)(a=e(a,++i,t))!=null&&(n===void 0?a>=a&&(n=r=a):(n>a&&(n=a),r<a&&(r=a)))}return[n,r]}var Hi=Array.prototype,Rs=Hi.slice;var Xi=Math.sqrt(50),Yi=Math.sqrt(10),Vi=Math.sqrt(2);function Qe(t,e,n){let r=(e-t)/Math.max(0,n),i=Math.floor(Math.log10(r)),a=r/Math.pow(10,i),o=a>=Xi?10:a>=Yi?5:a>=Vi?2:1,s,u,l;return i<0?(l=Math.pow(10,-i)/o,s=Math.round(t*l),u=Math.round(e*l),s/l<t&&++s,u/l>e&&--u,l=-l):(l=Math.pow(10,i)*o,s=Math.round(t/l),u=Math.round(e/l),s*l<t&&++s,u*l>e&&--u),u<s&&.5<=n&&n<2?Qe(t,e,n*2):[s,u,l]}function Vn(t,e,n){if(e=+e,t=+t,n=+n,!(n>0))return[];if(t===e)return[t];let r=e<t,[i,a,o]=r?Qe(e,t,n):Qe(t,e,n);if(!(a>=i))return[];let s=a-i+1,u=new Array(s);if(r)if(o<0)for(let l=0;l<s;++l)u[l]=(a-l)/-o;else for(let l=0;l<s;++l)u[l]=(a-l)*o;else if(o<0)for(let l=0;l<s;++l)u[l]=(i+l)/-o;else for(let l=0;l<s;++l)u[l]=(i+l)*o;return u}function ji(t,e,n){return e=+e,t=+t,n=+n,Qe(t,e,n)[2]}function jn(t,e,n){let r;for(;;){let i=ji(t,e,n);if(i===r||i===0||!isFinite(i))return[t,e];if(i>0){let a=Math.ceil(t/i),o=Math.floor(e/i);t=(a-(a*i>t))*i,e=(o+(o*i<e))*i}else if(i<0){let a=-i,o=Math.ceil(t*a),s=Math.floor(e*a);t=(o-(o/a>t))/a,e=(s+(s/a<e))/a}r=i}}function Qn(t){return Math.max(1,Math.ceil(Math.log(Gi(t))/Math.LN2)+1)}var Os=Qi(Math.random);function Qi(t){return function(n,r=0,i=n.length){let a=i-(r=+r);for(;a;){let o=t()*a--|0,s=n[a+r];n[a+r]=n[o+r],n[o+r]=s}return n}}var Zi=Array.prototype,Ji=Zi.slice;function Ki(t,e){return t-e}function ea(t){for(var e=0,n=t.length,r=t[n-1][1]*t[0][0]-t[n-1][0]*t[0][1];++e<n;)r+=t[e-1][1]*t[e][0]-t[e-1][0]*t[e][1];return r}var Zn=t=>()=>t;function ta(t,e){for(var n=-1,r=e.length,i;++n<r;)if(i=na(t,e[n]))return i;return 0}function na(t,e){for(var n=e[0],r=e[1],i=-1,a=0,o=t.length,s=o-1;a<o;s=a++){var u=t[a],l=u[0],d=u[1],c=t[s],f=c[0],g=c[1];if(ra(u,c,e))return 0;d>r!=g>r&&n<(f-l)*(r-d)/(g-d)+l&&(i=-i)}return i}function ra(t,e,n){var r;return ia(t,e,n)&&aa(t[r=+(t[0]===e[0])],n[r],e[r])}function ia(t,e,n){return(e[0]-t[0])*(n[1]-t[1])===(n[0]-t[0])*(e[1]-t[1])}function aa(t,e,n){return t<=e&&e<=n||n<=e&&e<=t}function oa(){}var me=[[],[[[1,1.5],[.5,1]]],[[[1.5,1],[1,1.5]]],[[[1.5,1],[.5,1]]],[[[1,.5],[1.5,1]]],[[[1,1.5],[.5,1]],[[1,.5],[1.5,1]]],[[[1,.5],[1,1.5]]],[[[1,.5],[.5,1]]],[[[.5,1],[1,.5]]],[[[1,1.5],[1,.5]]],[[[.5,1],[1,.5]],[[1.5,1],[1,1.5]]],[[[1.5,1],[1,.5]]],[[[.5,1],[1.5,1]]],[[[1,1.5],[1.5,1]]],[[[.5,1],[1,1.5]]],[]];function Kn(){var t=1,e=1,n=Qn,r=u;function i(l){var d=n(l);if(Array.isArray(d))d=d.slice().sort(Ki);else{let c=Yn(l,sa);for(d=Vn(...jn(c[0],c[1],d),d);d[d.length-1]>=c[1];)d.pop();for(;d[1]<c[0];)d.shift()}return d.map(c=>a(l,c))}function a(l,d){let c=d==null?NaN:+d;if(isNaN(c))throw new Error(`invalid value: ${d}`);var f=[],g=[];return o(l,c,function(h){r(h,l,c),ea(h)>0?f.push([h]):g.push(h)}),g.forEach(function(h){for(var p=0,v=f.length,b;p<v;++p)if(ta((b=f[p])[0],h)!==-1){b.push(h);return}}),{type:"MultiPolygon",value:d,coordinates:f}}function o(l,d,c){var f=new Array,g=new Array,h,p,v,b,m,P;for(h=p=-1,b=Me(l[0],d),me[b<<1].forEach(y);++h<t-1;)v=b,b=Me(l[h+1],d),me[v|b<<1].forEach(y);for(me[b<<0].forEach(y);++p<e-1;){for(h=-1,b=Me(l[p*t+t],d),m=Me(l[p*t],d),me[b<<1|m<<2].forEach(y);++h<t-1;)v=b,b=Me(l[p*t+t+h+1],d),P=m,m=Me(l[p*t+h+1],d),me[v|b<<1|m<<2|P<<3].forEach(y);me[b|m<<3].forEach(y)}for(h=-1,m=l[p*t]>=d,me[m<<2].forEach(y);++h<t-1;)P=m,m=Me(l[p*t+h+1],d),me[m<<2|P<<3].forEach(y);me[m<<3].forEach(y);function y(w){var k=[w[0][0]+h,w[0][1]+p],M=[w[1][0]+h,w[1][1]+p],U=s(k),I=s(M),E,D;(E=g[U])?(D=f[I])?(delete g[E.end],delete f[D.start],E===D?(E.ring.push(M),c(E.ring)):f[E.start]=g[D.end]={start:E.start,end:D.end,ring:E.ring.concat(D.ring)}):(delete g[E.end],E.ring.push(M),g[E.end=I]=E):(E=f[I])?(D=g[U])?(delete f[E.start],delete g[D.end],E===D?(E.ring.push(M),c(E.ring)):f[D.start]=g[E.end]={start:D.start,end:E.end,ring:D.ring.concat(E.ring)}):(delete f[E.start],E.ring.unshift(k),f[E.start=U]=E):f[U]=g[I]={start:U,end:I,ring:[k,M]}}}function s(l){return l[0]*2+l[1]*(t+1)*4}function u(l,d,c){l.forEach(function(f){var g=f[0],h=f[1],p=g|0,v=h|0,b=an(d[v*t+p]);g>0&&g<t&&p===g&&(f[0]=Jn(g,an(d[v*t+p-1]),b,c)),h>0&&h<e&&v===h&&(f[1]=Jn(h,an(d[(v-1)*t+p]),b,c))})}return i.contour=a,i.size=function(l){if(!arguments.length)return[t,e];var d=Math.floor(l[0]),c=Math.floor(l[1]);if(!(d>=0&&c>=0))throw new Error("invalid size");return t=d,e=c,i},i.thresholds=function(l){return arguments.length?(n=typeof l=="function"?l:Array.isArray(l)?Zn(Ji.call(l)):Zn(l),i):n},i.smooth=function(l){return arguments.length?(r=l?u:oa,i):r===u},i}function sa(t){return isFinite(t)?t:NaN}function Me(t,e){return t==null?!1:+t>=e}function an(t){return t==null||isNaN(t=+t)?-1/0:t}function Jn(t,e,n,r){let i=r-e,a=n-e,o=isFinite(i)||isFinite(a)?i/a:Math.sign(i)/Math.sign(a);return isNaN(o)?t:t+o-.5}var xi=nn(er(),1),_i=nn(pi(),1),wi=nn(bi(),1),In=256,Un=1024/In,Si=()=>new Promise(t=>setTimeout(t,0));function ms(t,e){let n=t.measureText(e),r=Math.ceil(n.actualBoundingBoxLeft)+3,i=Math.ceil(n.actualBoundingBoxAscent)+3,a=r+Math.ceil(n.actualBoundingBoxRight)+3,o=i+Math.ceil(n.actualBoundingBoxDescent)+3;if(a>t.canvas.width||o>t.canvas.height)throw Error("Oversize glyph");t.clearRect(0,0,a,o),t.fillText(e,r,i);let s=t.getImageData(0,0,a,o).data,u=new Uint8Array(a*o);for(let p=0;p<u.length;p++)u[p]=s[4*p+3];let d=Kn().size([a,o]).contour(u,127.5).coordinates.flat().map(p=>(0,xi.default)(p.map(([v,b])=>({x:v,y:b})),.28,!0).slice(0,-1).map(v=>({x:Math.round((v.x-r)*Un),y:Math.round((i-v.y)*Un),onCurve:!0}))).filter(p=>p.length>2);if(!d.length&&e.trim())throw Error("Missing outline");let c=d.flat(),f=c.map(p=>p.x),g=c.map(p=>p.y),h=c.length?Math.min(...f):0;return{unicode:[e.charCodeAt(0)],contours:d,advanceWidth:Math.round(n.width*Un),leftSideBearing:h,xMin:h,xMax:c.length?Math.max(...f):0,yMin:c.length?Math.min(...g):0,yMax:c.length?Math.max(...g):0}}function vs(t,e,n,r,i){let a=wi.default.default();Object.assign(a.name,{fontFamily:i,fontSubFamily:"Regular",postScriptName:i,fullName:i,uniqueSubFamily:i}),e.font=n;for(let l of[...r].sort())a.glyf.push(ms(e,l));let o=new Uint8Array(new _i.default.default().write(a)),s="";for(let l=0;l<o.length;l+=8192)s+=String.fromCharCode(...o.subarray(l,l+8192));t.addFileToVFS(i+".ttf",btoa(s)),t.addFont(i+".ttf",i,"normal");let u=t.getFont(i,"normal").metadata;for(let l of r)if(!u.characterToGlyph(l.charCodeAt(0)))throw Error("Missing glyph")}async function bs(t,e){let n=document.createElement("span").style,r=new Map,i=new Map;for(let s of e)if(s)for(let u of s.layers){if(!u.text)continue;if(!i.has(u.font)){n.font=u.font;let d=parseFloat(n.fontSize);n.fontSize=In+"px",r.has(n.font)||r.set(n.font,{name:"BookFace"+r.size,chars:new Set}),i.set(u.font,{size:d,face:r.get(n.font)})}let{face:l}=i.get(u.font);if(Mi(u))for(let d of u.text)l.chars.add(d)}let a=document.createElement("canvas");a.width=a.height=In*3;let o=a.getContext("2d",{willReadFrequently:!0});for(let[s,u]of r){if(u.chars.size)try{vs(t,o,s,u.chars,u.name),u.ready=!0}catch(l){console.warn("[p5.book] Using page pixels for",s,l)}await Si()}return a.width=0,i}function Mi(t){return t.color&&!/^#[0-9a-f]{6}$/i.test(t.color)?!1:!t.text||!parseFloat(t.spacing)&&/^[\u0020-\u007e\u00a0-\u024f\u0370-\u052f\u2000-\u206f\u20a0-\u20cf\u2100-\u22ff\u3000-\u30ff\u4e00-\u9fff]+$/.test(t.text)}function yi(t,e,n,r,i,a,o,s){let u=e._printPages[n],l=e.bleedWidth,d=e.bleedHeight;if(t.saveGraphicsState(),o&&t.rect(s?o:0,0,o,d,null).clip().discardPath(),!u||u.layers.some(c=>!Mi(c)||c.text&&!r.get(c.font).face.ready))return t.addImage(e._pageImages[n],a,0,l,d),t.restoreGraphicsState(),!1;for(let c of u.layers){if(c.image){t.addImage(c.image,"PNG",a,0,l,d,void 0,"FAST");continue}t.advancedAPI(f=>{let[g,h,p,v,b,m]=c.matrix;if(f.setCurrentTransformationMatrix(new f.Matrix(g*l/u.width,h*d/u.height,p*l/u.width,v*d/u.height,a+b*l/u.width,m*d/u.height)),c.alpha!==1&&f.setGState(new f.GState({opacity:c.alpha})),c.rect){f.setFillColor(c.color),f.rect(...c.rect,"F");return}let{size:P,face:y}=r.get(c.font);f.setFont(y.name,"normal"),f.setFontSize(P*f.internal.scaleFactor),f.setTextColor(c.color),i.font=c.font;let w=i.measureText(c.text).width,k=f.getFont().metadata.widthOfString(c.text,P,0),M=c.x-w*(c.anchor==="middle"?.5:c.anchor==="end"?1:0);f.setCurrentTransformationMatrix(new f.Matrix(k?w/k:1,0,0,1,M,c.y)),f.text(c.text,0,0,{baseline:"alphabetic"})})}return t.restoreGraphicsState(),!0}function Ne(t,e){if(!e)return;let{pageContext:n}=t.internal.getCurrentPageInfo(),{mediaBox:r}=n,i=e*t.internal.scaleFactor;n.trimBox={bottomLeftX:r.bottomLeftX+i,bottomLeftY:r.bottomLeftY+i,topRightX:r.topRightX-i,topRightY:r.topRightY-i},n.bleedBox={...r}}async function ki(t,e,n){let r=t._bleed,i=t.bleedHeight,a=f=>f[1]==null?t.bleedWidth:t._trimW*2+r*2,o=f=>f>i?"l":"p",s=a(n[0]),u=new window.jspdf.jsPDF({unit:t._unit,format:[s,i],orientation:o(s),compress:!0,putOnlyUsedFonts:!0,floatPrecision:6}),l=await bs(u,t._printPages),d=document.createElement("canvas").getContext("2d"),c=performance.now();for(let[f,g]of n.entries()){let[h,p]=g,v=a(g);f&&u.addPage([v,i],o(v)),Ne(u,r),yi(u,t,h,l,d,0,p==null?0:v/2,!1),p!=null&&yi(u,t,p,l,d,t._trimW,v/2,!0),t._printMarks&&t._drawPrintMarksOn(u,v-2*r,i-2*r,r),performance.now()-c>70&&(t._onExportProgress?.(f+1,n.length),await Si(),c=performance.now())}u.save(e)}var Ei=`/* \u2500\u2500 progress UI \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
/* Injected by Book._createProgressUI() via a <style id="p5book-progress-styles"> tag */

#p5book-progress {
    position: fixed;
    z-index: 99998;
    display: flex;
    flex-direction: column;
    pointer-events: none;
}

/* full-screen overlay variant (opt-in via { progressBar: true }) */
#p5book-progress.is-overlay {
    inset: 0;
    align-items: center;
    justify-content: center;
    gap: 14px;
    background: rgba(255, 255, 255, 0.92);
    font-family: monospace;
    font-size: 13px;
}

/* default: small non-blocking corner badge */
#p5book-progress.is-corner {
    bottom: 16px;
    right: 16px;
    align-items: flex-end;
    gap: 6px;
}

#p5book-prog-label.is-overlay {
    opacity: 0.5;
}

#p5book-prog-label.is-corner {
    font-family: monospace;
    font-size: 11px;
    background: rgba(0, 0, 0, 0.55);
    color: #fff;
    padding: 4px 9px;
    border-radius: 20px;
    letter-spacing: 0.03em;
}

.p5book-prog-track {
    border-radius: 2px;
    overflow: hidden;
}

.p5book-prog-track.is-overlay {
    width: 240px;
    height: 3px;
    background: rgba(0, 0, 0, 0.1);
}

.p5book-prog-track.is-corner {
    width: 120px;
    height: 2px;
    background: rgba(0, 0, 0, 0.15);
}

#p5book-prog-bar {
    height: 100%;
    width: 0%;
    border-radius: 2px;
}

#p5book-prog-bar.is-overlay {
    background: #000;
    transition: width 0.1s linear;
}

#p5book-prog-bar.is-corner {
    background: rgba(255, 255, 255, 0.9);
    transition: width 0.12s linear;
}`;var Vt=class t{constructor(e,n,r,i,a,o){if(!window.jspdf)throw new Error(`[p5.book] jsPDF not found. Add this before p5.book.js:
<script src="https://unpkg.com/jspdf@latest/dist/jspdf.umd.min.js"><\/script>`);let{jsPDF:s}=window.jspdf;this._p=e;let u=p=>p!=null&&typeof p=="object"&&!Array.isArray(p),l={};u(o)?(l=o,o=void 0):u(a)?(l=a,a=void 0):u(i)&&(l=i,i=void 0),this._imageType=(l.imageType||"jpeg").toLowerCase(),this._jpegQuality=l.jpegQuality??.92,this._thumbnails=[];let d=l.autoCanvas!==!1;this._progressBarOverlay=l.progressBar===!0;let c,f,g,h;if(typeof n=="string"?(c=n.toLowerCase(),g=r,f="mm",h=typeof i=="string"?i:"book.pdf"):(c=[n,r],g=i,qn.includes(a)?(f=a,h=o||"book.pdf"):(f="in",h=a||"book.pdf")),g!=null&&typeof g!="number"&&(console.warn("[p5.book] totalPages should be a number or omitted; got:",g),g=null),this._progressive=l.progressive??(g>=32&&!this._progressBarOverlay),this._compactPages=l.compactPages??this._progressive,this._unit=f,this._pdf=new s({unit:f,format:c,orientation:Array.isArray(c)&&c[0]>c[1]?"l":"p"}),Array.isArray(c)?(this._trimW=c[0],this._trimH=c[1]):(this._trimW=this._pdf.internal.pageSize.getWidth(),this._trimH=this._pdf.internal.pageSize.getHeight()),d){let v=Math.round(500*this._trimH/this._trimW);this._p.createCanvas(500,v)}this._filename=h,this._bleed=0,this._printMarks=!1,this._viewSpread=!1,this._exportSpread=!1,this._skipCoversInMainPDF=!1,this._coverInnerPagesInCoverPDF=!1,this._innerSpineColor="#ffffff",this._saddleStitch=!1,this._rtl=!1,this._dpi=null,this._pageThickMM=.1,this._3dColors={bg:null,edge:["#f0ece4","#f0ece4","#f0ece4"]},this._3dHideColors=!1,this._viewerMode=l.progressive===!0?"grid":"flipbook",this._flipAnimation=!1,this._flipDuration=600,this._bleedWarnedOnce=!1,this.bleed=new Proxy({},{get:(p,v)=>(this._bleedWarnedOnce||(this._bleedWarnedOnce=!0,console.warn("[p5.book] book.bleed accessed before setBleed() \u2014 calls are no-ops. Add book.setBleed(amount) in setup() to enable bleed.")),v==="draw"?()=>{}:()=>{})}),this._spineGfx=null,this._spineThicknessMM=null,this._pageImages=[],this._rawCanvases=[],this._columns=1,this._columnGutter=20,this._page=0,this.totalPages=g??null,this._progressEl=null,this._viewerShown=!1,this._pagesProcessed=0,this._pageQueue=Promise.resolve(),this._addPageOverflowWarned=!1,this._printDPI=d&&this._p.drawingContext instanceof CanvasRenderingContext2D?l.printDPI??300:0,this._printDPI&&this.setDPI(this._printDPI),this._printPages=[],l.editableText!==!1&&(this._capturePrint=zn(this)),this._progressive&&this.totalPages>0?(this._startBackgroundRendering(),queueMicrotask(()=>{this._viewerShown||rn(this,!0)})):this.totalPages!=null&&this._createProgressUI()}_startBackgroundRendering(){let e=new MessageChannel,n=!1,r=!1,i=!1,a=null,o,s=()=>{i||n||!document.hidden||(n=!0,e.port2.postMessage(null))},u=()=>{let c=a;a=null,c?.()};this._schedulePage=c=>{a=c,document.hidden?s():o=requestAnimationFrame(u)};let l=()=>{document.hidden?(cancelAnimationFrame(o),s()):a&&(o=requestAnimationFrame(u))},d=()=>{i=!0,document.removeEventListener("visibilitychange",l),e.port1.close(),e.port2.close(),this._schedulePage=null,this._stopBackgroundRendering=null};this._stopBackgroundRendering=d,e.port1.onmessage=async()=>{if(n=!1,i||!document.hidden)return;if(a){u(),s();return}let c=this._p;if(!(r||!c.isLooping()||this.page>=this.totalPages||this._pagesProcessed<this.page)){if(!c._setupDone||c._inUserDraw){setTimeout(s,100);return}r=!0;try{await c.redraw(),s()}catch(f){throw d(),f}finally{r=!1}}},document.addEventListener("visibilitychange",l),s()}_createProgressUI(){if(!document.getElementById("p5book-progress-styles")){let i=document.createElement("style");i.id="p5book-progress-styles",i.textContent=Ei,document.head.appendChild(i)}let e=this._progressBarOverlay?"overlay":"corner",n=this._progressBarOverlay?`rendering page 0 / ${this.totalPages}`:`0 / ${this.totalPages}`,r=document.createElement("div");r.id="p5book-progress",r.className=`is-${e}`,r.innerHTML=`
      <div id="p5book-prog-label" class="is-${e}">${n}</div>
      <div class="p5book-prog-track is-${e}">
        <div id="p5book-prog-bar" class="is-${e}"></div>
      </div>
    `,document.body.appendChild(r),this._progressEl=r}_updateProgressUI(){if(!this._progressEl)return;let e=Math.round(this._pagesProcessed/this.totalPages*100),n=this._progressEl.querySelector("#p5book-prog-bar"),r=this._progressEl.querySelector("#p5book-prog-label");n&&(n.style.width=e+"%"),r&&(r.textContent=this._progressBarOverlay?`rendering page ${this._pagesProcessed} / ${this.totalPages}`:`${this._pagesProcessed} / ${this.totalPages}`)}_removeProgressUI(){this._progressEl&&(this._progressEl.remove(),this._progressEl=null)}get page(){return this._page}_spineWidthPx(){let e=this._trimH*(ue[this._unit]||25.4),n=this._spineThicknessMM??Math.max(3,Math.ceil((this.totalPages||1)/2)*this._pageThickMM+2);return Math.max(8,Math.round(this._p.height*n/e))}_createSpineGraphics(e=null){let n=this._p.createGraphics(this._spineWidthPx(),this._p.height);if(n.pixelDensity(this._p.pixelDensity()),n.draw=r=>r(n),e?.canvas){let r=n.canvas.getContext("2d");r.save(),r.setTransform(1,0,0,1,0,0),r.drawImage(e.canvas,0,0,e.canvas.width,e.canvas.height,0,0,n.canvas.width,n.canvas.height),r.restore()}return n}_rebuildSpineGraphics(){if(!this._spineGfx)return;let e=this._spineGfx;this._spineGfx=this._createSpineGraphics(e),e.remove?.()}get spine(){return this._spineGfx||(this._spineGfx=this._createSpineGraphics()),this._spineGfx}setDPI(e){if(this.page>0)throw new Error("[p5.book] setDPI() must be called before addPage()");e=Math.max(this._printDPI||0,e),this._dpi=e;let n=ue[this._unit]||25.4,r=this._trimW*n/25.4,i=this._trimH*n/25.4,a=e*r/this._p.width,o=Math.round(e*i),s=Math.round(o/a);this._printDPI&&(a=Math.max(Math.ceil(e*r-1e-7)/this._p.width,Math.ceil(e*i-1e-7)/s)),this._p.pixelDensity(a),s!==this._p.height&&this._p.resizeCanvas(this._p.width,s),this._rebuildSpineGraphics(),this._bleed&&this._configureBleed()}set3DBackground(e){this._3dColors.bg=e}set3DEdgeColor(e){let n=Array.isArray(e)?e:[e];this._3dColors.edge=[0,1,2].map(r=>n[r]??n[n.length-1])}showColorPickers(e=!0){this._3dHideColors=!e}setSaddleStitch(e){this._saddleStitch=!!e}setViewerMode(e){["flipbook","grid","3d"].includes(e)?this._viewerMode=e:console.warn(`[p5.book] Invalid viewer mode "${e}". Use "flipbook", "grid", or "3d".`)}setFlipAnimation(e=!0){this._flipAnimation=!!e}setFlipDuration(e){Number.isFinite(e)&&e>0&&(this._flipDuration=e)}setSpineThickness(e,n="mm"){e==null?this._spineThicknessMM=null:this._spineThicknessMM=e*(ue[n]||1),this._rebuildSpineGraphics()}setPageThickness(e,n="mm"){this._pageThickMM=e*(ue[n]||1),this._rebuildSpineGraphics()}setSpread(e,n=e){if(this.page>0)throw new Error("[p5.book] setSpread() must be called before addPage()");this._viewSpread=!!e,this._exportSpread=!!n}setViewSpread(e=!0){if(this.page>0)throw new Error("[p5.book] setViewSpread() must be called before addPage()");this._viewSpread=!!e}setExportSpread(e=!0){if(this.page>0)throw new Error("[p5.book] setExportSpread() must be called before addPage()");this._exportSpread=!!e}setSkipCoversInMainPDF(e=!0){this._skipCoversInMainPDF=!!e}setSeparateCoverStock(e=!0){let n=!!e;this._coverInnerPagesInCoverPDF=n,this._skipCoversInMainPDF=n}get innerSpine(){return this._innerSpineColor}set innerSpine(e){this._innerSpineColor=e||"#ffffff"}setDirection(e){if(this.page>0)throw new Error("[p5.book] setDirection() must be called before addPage()");this._rtl=e==="rtl"}setBleed(e,n){if(this.page>0)throw new Error("[p5.book] setBleed() must be called before addPage()");if(!Number.isFinite(e)||e<0)throw new Error("[p5.book] Bleed must be a non-negative number.");let r=n||this._unit,i=e*(ue[r]||25.4);this._bleed=i/(ue[this._unit]||25.4),this._printMarks=!0,this._rebuildPDF(),this._configureBleed()}get bleedX(){return this._p.width*this._bleed/this._trimW}get bleedY(){return this._p.height*this._bleed/this._trimH}_configureBleed(){let e=this._p,n=e._renderer,r=e.drawingContext;if(this._bleedGfx?.remove(),this._bleedGfx=null,Object.defineProperty(this,"bleed",{configurable:!0,get:()=>{if(!this._bleedGfx){let u=e.createGraphics(e.width,e.height);u.pixelDensity(e.pixelDensity()),u.draw=l=>l(u),this._bleedGfx=u}return this._bleedGfx}}),!r.setTransform){this._bleed&&this.bleed;return}this._extendedCanvas=!0;let i=e.pixelDensity();this._trimPixelsW=Math.floor(e.width*i),this._trimPixelsH=Math.floor(e.height*i);let a=e.canvas,o={};for(let u in r)(typeof r[u]=="string"||typeof r[u]=="number"||typeof r[u]=="boolean")&&(o[u]=r[u]);let s=r.getLineDash();a.width=Math.round((e.width+2*this.bleedX)*i),a.height=Math.round((e.height+2*this.bleedY)*i),a.style.width=a.width/i+"px",a.style.height=a.height/i+"px";for(let u in o)try{r[u]=o[u]}catch{}if(r.setLineDash(s),!this._bleedReset){let u=n.resetMatrix.bind(n),l=!1;this._bleedReset=n.resetMatrix=()=>{let d=u();return l?r.setTransform(a.width/e.width,0,0,a.height/e.height,0,0):r.translate(this.bleedX,this.bleedY),d};for(let d of["background","clear"]){let c=n[d].bind(n);n[d]=(...f)=>{l=!0;try{return c(...f)}finally{l=!1}}}}n.resetMatrix()}setCropMarks(e){this._printMarks=!!e}setCropMark(e){this.setCropMarks(e)}setTrimMark(e){this.setCropMarks(e)}setPrintMarks(e){this.setCropMarks(e)}letterSpacing(e){return this._p.drawingContext.letterSpacing=`${e}px`,this._bleedGfx&&(this._bleedGfx.drawingContext.letterSpacing=`${e}px`),this}get bleedWidth(){return this._trimW+2*this._bleed}get bleedHeight(){return this._trimH+2*this._bleed}_rebuildPDF(){let{jsPDF:e}=window.jspdf;this._pdf=new e({unit:this._unit,format:[this.bleedWidth,this.bleedHeight],orientation:this.bleedWidth>this.bleedHeight?"l":"p"})}get pageNumber(){return this._page+1}get progress(){return this.totalPages>1?this._page/(this.totalPages-1):1}isFirstPage(){return this._page===0}isLastPage(){return this._page===this.totalPages-1}isLeftPage(){return this._viewSpread?this._page===0||this._page===this.totalPages-1?!1:this._rtl?this._page%2===0:this._page%2===1:(console.warn("isLeftPage() is only meaningful when view spread is enabled (setViewSpread(true) or setSpread(true))"),!1)}isRightPage(){return this._viewSpread?this._page===0||this._page===this.totalPages-1?!1:this._rtl?this._page%2===1:this._page%2===0:(console.warn("isRightPage() is only meaningful when view spread is enabled (setViewSpread(true) or setSpread(true))"),!1)}addPage(){if(this.totalPages!=null&&this._page>=this.totalPages)return this._addPageOverflowWarned||(this._addPageOverflowWarned=!0,console.info(`[p5.book] Successfully generated ${this.totalPages} pages. Additional addPage() calls are ignored.`)),this._pageQueue;let e=this._bleed,n=this._p.canvas;this._printPages.push(this._capturePrint?.(this.page+1===this.totalPages));let r=document.createElement("canvas"),i=e>0&&!this._extendedCanvas;r.width=i?Math.round(n.width*this.bleedWidth/this._trimW):n.width,r.height=i?Math.round(n.height*this.bleedHeight/this._trimH):n.height;let a=r.getContext("2d");this._bleedGfx&&(a.drawImage(this._bleedGfx.canvas,0,0,r.width,r.height),this._bleedGfx.clear()),a.drawImage(n,Math.round((r.width-n.width)/2),Math.round((r.height-n.height)/2));let o=this._page;this._page++;let s=this._pageQueue,u;return this._pageQueue=new Promise(l=>{u=l}),s.then(()=>{(this._schedulePage||requestAnimationFrame)(()=>{o>0&&this._pdf.addPage([this.bleedWidth,this.bleedHeight],this.bleedWidth>this.bleedHeight?"l":"p"),Ne(this._pdf,e),this._rawCanvases.push(r);let d=this._imageType==="png"?"image/png":"image/jpeg",c=this._imageType==="png"?"PNG":"JPEG",f=r.toDataURL(d,this._jpegQuality);if(this._pageImages.push(f),this._compactPages){let g=document.createElement("canvas"),h=Math.min(1,360/Math.max(r.width,r.height));g.width=Math.max(1,Math.round(r.width*h)),g.height=Math.max(1,Math.round(r.height*h)),g.getContext("2d").drawImage(r,0,0,g.width,g.height),this._thumbnails[o]=g.toDataURL("image/png");let p=new Image;p.onload=()=>{p.onload=null,this._rawCanvases[o]===r&&(this._rawCanvases[o]=p,r.width=r.height=0)},p.src=d==="image/png"?f:r.toDataURL("image/png")}this._pdf.addImage(f,c,0,0,e>0?this.bleedWidth:this._trimW,e>0?this.bleedHeight:this._trimH),this._printMarks&&this._drawPrintMarksOn(this._pdf,this._trimW,this._trimH,e),this._pagesProcessed++,this._updateProgressUI(),this._refreshGrid?.(),this.totalPages!=null&&o===this.totalPages-1&&(this._p.noLoop(),this._stopBackgroundRendering?.(),this._showViewer()),u()})}),this._pageQueue}_drawPrintMarksOn(e,n,r,i){if(i<=0)return;let a=ue[this._unit]||25.4,o=1/a,s=.3/a,u=i,l=i,d=i+n,c=i+r,f=2*i+n,g=2*i+r,h=[[0,l,u-o,l],[u,0,u,l-o],[f,l,d+o,l],[d,0,d,l-o],[0,c,u-o,c],[u,g,u,c+o],[f,c,d+o,c],[d,g,d,c+o]];e.setGState(new e.GState({"blend-mode":"Difference"})),e.setDrawColor(255,255,255),e.setLineWidth(s),h.forEach(([p,v,b,m])=>e.line(p,v,b,m)),e.setGState(new e.GState({"blend-mode":"Normal"}))}_makeSpreadCanvas(e,n){let r=this._bleed,i=this._trimPixelsW??this._p.canvas.width,a=this._trimPixelsH??this._p.canvas.height,o=document.createElement("canvas");if(r>0){let s=e.width,u=(s-i)/2;o.width=2*i+2*u,o.height=e.height;let l=o.getContext("2d"),d=s-u;l.drawImage(e,0,0,d,o.height,0,0,d,o.height),l.drawImage(n,u,0,d,o.height,d,0,d,o.height)}else{o.width=i*2,o.height=a;let s=o.getContext("2d");s.drawImage(e,0,0,i,a,0,0,i,a),s.drawImage(n,0,0,i,a,i,0,i,a)}return o}_buildSpreadsFromPairs(e){let{jsPDF:n}=window.jspdf,r=this._bleed,i=this.bleedWidth,a=this.bleedHeight,o=2*this._trimW+2*r,s=(c,f)=>c>f?"l":"p",l=e[0][1]===null?i:o,d=new n({unit:this._unit,format:[l,a],orientation:s(l,a)});return e.forEach(([c,f],g)=>{let h=f===null,p=h?i:o;g>0&&d.addPage([p,a],s(p,a)),Ne(d,r);let v=this._imageType==="png"?"image/png":"image/jpeg",b=this._imageType==="png"?"PNG":"JPEG";if(h)d.addImage(this._pageImages[c],b,0,0,i,a),this._printMarks&&this._drawPrintMarksOn(d,this._trimW,this._trimH,r);else{let m=this._makeSpreadCanvas(this._rawCanvases[c],this._rawCanvases[f]);d.addImage(m.toDataURL(v,this._jpegQuality),b,0,0,o,a),this._printMarks&&this._drawPrintMarksOn(d,2*this._trimW,this._trimH,r)}}),d}_buildSpreadPDF(){let e=this._rawCanvases.length;if(e<2)throw new Error("[p5.book] spread requires at least 2 pages");if((e-2)%2!==0)throw new Error("[p5.book] spread requires an even total page count");let n=[[0,null]];for(let r=1;r<e-1;r+=2)n.push(this._rtl?[r+1,r]:[r,r+1]);return n.push([e-1,null]),this._buildSpreadsFromPairs(n)}_buildSimplePDFFromIndices(e){let{jsPDF:n}=window.jspdf;if(!e||e.length===0)throw new Error("[p5.book] no interior pages to export.");let r=this.bleedWidth,i=this.bleedHeight,a=r>i?"l":"p",o=new n({unit:this._unit,format:[r,i],orientation:a}),s=this._imageType==="png"?"image/png":"image/jpeg",u=this._imageType==="png"?"PNG":"JPEG",l=this._bleed;return e.forEach((d,c)=>{c>0&&o.addPage([r,i],a),Ne(o,l),o.addImage(this._pageImages[d],u,0,0,r,i),this._printMarks&&this._drawPrintMarksOn(o,this._trimW,this._trimH,l)}),o}_buildMainPDF(){let e=this._rawCanvases.length;if(e===0)throw new Error("[p5.book] no pages to export.");if(!this._skipCoversInMainPDF)return this._exportSpread?this._buildSpreadPDF():this._pdf;let n=this._coverInnerPagesInCoverPDF,r=1+(n?1:0),i=e-1-(n?1:0),a=i-r;if(a<=0)throw new Error(n?"[p5.book] no pages left for main PDF after excluding first/last interior pages in separate-cover-stock mode.":"[p5.book] cover-only book: no interior pages left after skipping cover/back cover.");if(this._exportSpread){if(a%2!==0)throw new Error("[p5.book] spread requires an even total page count");let s=[];for(let u=r;u<i;u+=2)s.push(this._rtl?[u+1,u]:[u,u+1]);return this._buildSpreadsFromPairs(s)}let o=[];for(let s=r;s<i;s++)o.push(s);return this._buildSimplePDFFromIndices(o)}_buildAllPagesPDF(){return this._exportSpread?this._buildSpreadPDF():this._pdf}_buildNoCoverPDF(){let e=this._rawCanvases.length,n=this._coverInnerPagesInCoverPDF,r=1+(n?1:0),i=e-1-(n?1:0),a=i-r;if(a<=0)throw new Error(n?"[p5.book] no pages left after excluding first/last interior pages in separate-cover-stock mode.":"[p5.book] no interior pages to export.");if(this._exportSpread){if(a%2!==0)throw new Error("[p5.book] spread requires an even total page count");let s=[];for(let u=r;u<i;u+=2)s.push(this._rtl?[u+1,u]:[u,u+1]);return this._buildSpreadsFromPairs(s)}let o=[];for(let s=r;s<i;s++)o.push(s);return this._buildSimplePDFFromIndices(o)}_buildCoversOnlyPDF(){let e=this._rawCanvases.length;if(e===0)throw new Error("[p5.book] no pages to export.");return e===1?this._buildSimplePDFFromIndices([0]):this._buildSimplePDFFromIndices([0,e-1])}_buildSaddleStitchPDF(){let e=this._rawCanvases.length;if(e%4!==0)throw new Error("[p5.book] saveSaddleStitch() requires a page count divisible by 4, got "+e);let n=[];for(let r=0;r<e/2;r++){let i=r%2===0?[e-1-r,r]:[r,e-1-r];n.push(this._rtl?[i[1],i[0]]:i)}return this._buildSpreadsFromPairs(n)}_makeTrimCanvas(e,n,r){if(this._bleed<=0)return e;let i=this._trimPixelsW??this._p.canvas.width,a=this._trimPixelsH??this._p.canvas.height,o=Math.round(i*this._bleed/this._trimW),s=Math.round(a*this._bleed/this._trimH),u=n||i,l=r||a,d=document.createElement("canvas");return d.width=u,d.height=l,d.getContext("2d").drawImage(e,o,s,u,l,0,0,u,l),d}_buildViewItems(e=!0){let n=this._rawCanvases.length,r=this._trimPixelsW??this._p.canvas.width,i=this._trimPixelsH??this._p.canvas.height,a=this._viewSpread&&n>=2&&(n-2)%2===0,o=this._imageType==="png"?"image/png":"image/jpeg",s=d=>d.toDataURL(o,this._jpegQuality),u=(d,c,f)=>e?d:this._makeTrimCanvas(d,c,f);if(!a)return this._rawCanvases.map((d,c)=>({src:e||!this._bleed?this._pageImages[c]:s(u(d)),thumbnail:e||!this._bleed?this._thumbnails[c]:void 0,label:String(c+1)}));let l=[];l.push({src:e||!this._bleed?this._pageImages[0]:s(u(this._rawCanvases[0])),label:"cover"});for(let d=1;d<n-1;d+=2){let[c,f]=this._rtl?[d+1,d]:[d,d+1],g=this._makeSpreadCanvas(this._rawCanvases[c],this._rawCanvases[f]);l.push({src:s(u(g,2*r,i)),label:`pp.\xA0${d+1}\u2013${d+2}`})}return l.push({src:e||!this._bleed?this._pageImages[n-1]:s(u(this._rawCanvases[n-1])),label:"back cover"}),l}_showViewer(){rn(this)}finish(e){return e&&(this._filename=e),this._p.noLoop(),this.totalPages==null&&this._capturePrint?.(!0),this._pageQueue.then(()=>{this._stopBackgroundRendering?.(),this._showViewer()})}async _download(e,n){if(!this._exporting){this._exporting=!0;try{await this._pageQueue;let r=this._pageImages.length,i=n?this._coverInnerPagesInCoverPDF?2:1:0;if(r<=i*2)throw Error("No pages to export.");if(this._exportSpread&&r%2)throw Error("Spreads need an even page count.");if(!this._printPages.some(Boolean)){(n?this._buildNoCoverPDF():this._buildAllPagesPDF()).save(e);return}let a=[];for(let o=i;o<r-i;o++)!this._exportSpread||o===0||o===r-1?a.push([o,null]):(a.push(this._rtl?[o+1,o]:[o,o+1]),o++);await ki(this,e,a)}catch(r){console.error("[p5.book]",r),alert("[p5.book] Download failed: "+r.message)}finally{this._exporting=!1}}}save(e){return this._download(e||this._filename,this._skipCoversInMainPDF)}saveAllPages(e){return this._download(e||this._filename,!1)}saveNoCover(e){return this._download(e||this._filename.replace(/\.pdf$/i,"-no-cover.pdf"),!0)}saveCoversOnly(e){let n=e||this._filename.replace(/\.pdf$/i,"-covers-only.pdf");try{this._buildCoversOnlyPDF().save(n)}catch(r){console.error("[p5.book]",r.message),alert("[p5.book] saveCoversOnly(): "+r.message)}}_buildCoverPDF(){let{jsPDF:e}=window.jspdf,n=ue[this._unit]||25.4,r=this._rawCanvases.length;if(r===0)throw new Error("[p5.book] no pages to export.");let a=(this._spineThicknessMM??Math.max(3,Math.ceil((this.totalPages||1)/2)*this._pageThickMM+2))/n,o=this._rawCanvases[0],s=this._rawCanvases[r-1],u=o.width,l=o.height,d=Math.max(4,Math.round(a/this.bleedWidth*u)),c=(m,P,y="outer")=>{let w=u-Math.round(u*this._bleed/this.bleedWidth),k=document.createElement("canvas");k.width=w*2+d,k.height=l;let M=k.getContext("2d");return M.drawImage(m,0,0,w,l,0,0,w,l),y==="outer"&&this._spineGfx?M.drawImage(this._spineGfx.canvas,0,0,this._spineGfx.canvas.width,this._spineGfx.canvas.height,w,0,d,l):(M.fillStyle=y==="inner"?this._innerSpineColor:"#1a1a1a",M.fillRect(w,0,d,l)),M.drawImage(P,u-w,0,w,l,w+d,0,w,l),k},f=this._bleed,g=2*(this._trimW+f)+a,h=this.bleedHeight,p=new e({unit:this._unit,format:[g,h],orientation:"l"}),v=this._imageType==="png"?"image/png":"image/jpeg",b=this._imageType==="png"?"PNG":"JPEG";if(p.addImage(c(s,o).toDataURL(v,this._jpegQuality),b,0,0,g,h),this._printMarks&&f>0){let m=1/n,P=.3/n,y=f,w=f+this._trimH,k=h,M=f,U=g-f,I=f+this._trimW,E=I+a,D=[[0,y,M-m,y],[M,0,M,y-m],[0,w,M-m,w],[M,k,M,w+m],[g,y,U+m,y],[U,0,U,y-m],[g,w,U+m,w],[U,k,U,w+m],[I,0,I,y-m],[I,k,I,w+m],[E,0,E,y-m],[E,k,E,w+m]];p.setGState(new p.GState({"blend-mode":"Difference"})),p.setDrawColor(255,255,255),p.setLineWidth(P),D.forEach(([X,L,H,C])=>p.line(X,L,H,C)),p.setGState(new p.GState({"blend-mode":"Normal"}))}if(this._coverInnerPagesInCoverPDF){if(r<3)throw new Error("[p5.book] separate cover stock mode needs at least 1 interior page.");let m=this._rawCanvases[1],P=this._rawCanvases[r-2];if(p.addPage([g,h],"l"),p.addImage(c(m,P,"inner").toDataURL(v,this._jpegQuality),b,0,0,g,h),this._printMarks&&f>0){let y=1/n,w=.3/n,k=f,M=f+this._trimH,U=h,I=f,E=g-f,D=f+this._trimW,X=D+a,L=[[0,k,I-y,k],[I,0,I,k-y],[0,M,I-y,M],[I,U,I,M+y],[g,k,E+y,k],[E,0,E,k-y],[g,M,E+y,M],[E,U,E,M+y],[D,0,D,k-y],[D,U,D,M+y],[X,0,X,k-y],[X,U,X,M+y]];p.setGState(new p.GState({"blend-mode":"Difference"})),p.setDrawColor(255,255,255),p.setLineWidth(w),L.forEach(([H,C,B,W])=>p.line(H,C,B,W)),p.setGState(new p.GState({"blend-mode":"Normal"}))}}return p}saveCover(e){if(this._rawCanvases.length===0){alert("[p5.book] saveCover(): no pages to export.");return}try{this._buildCoverPDF().save(e||this._filename.replace(/\.pdf$/i,"-cover.pdf"))}catch(r){alert("[p5.book] saveCover(): "+r.message)}}saveSaddleStitch(e){let n=this._rawCanvases.length;if(n===0){alert("[p5.book] saveSaddleStitch(): no pages to export.");return}if(n%4!==0){alert(`[p5.book] saveSaddleStitch(): page count must be divisible by 4, but you have ${n} pages. Try ${Math.ceil(n/4)*4} pages.`);return}try{this._buildSaddleStitchPDF().save(e||this._filename.replace(/\.pdf$/i,"-saddle.pdf"))}catch(r){alert("[p5.book] saveSaddleStitch(): "+r.message)}}_copyPageImage(e){let n=document.createElement("canvas");return n.width=e.width,n.height=e.height,n.getContext("2d").drawImage(e,0,0),n}async exportFrames(e="png"){if(this._rawCanvases.length===0){console.warn("[p5.book] exportFrames(): no pages captured yet.");return}let n=e==="jpeg"||e==="jpg",r=n?"image/jpeg":"image/png",i=n?"jpg":"png",a=n?this._jpegQuality:void 0,o=this._filename.replace(/\.pdf$/i,"");for(let s=0;s<this._rawCanvases.length;s++){let u=document.createElement("a"),l=this._rawCanvases[s];l instanceof HTMLImageElement?u.href=n?this._copyPageImage(l).toDataURL(r,a):l.src:u.href=l.toDataURL(r,a),u.download=`${o}-${String(s+1).padStart(4,"0")}.${i}`,document.body.appendChild(u),u.click(),document.body.removeChild(u),await new Promise(d=>setTimeout(d,80))}}columnNum(e,n){return e===void 0?this._columns:(this._columns=Math.max(1,Math.floor(e)),n!==void 0&&(this._columnGutter=n),this)}static _isCJK(e){let n=e.charCodeAt(0);return n>=19968&&n<=40959||n>=12288&&n<=12351||n>=12352&&n<=12447||n>=12448&&n<=12543||n>=44032&&n<=55215||n>=65280&&n<=65519}static _wrapText(e,n,r){let i=[];for(let a of n.split(`
`)){if(a===""){i.push("");continue}if(Array.from(a).some(t._isCJK)){let s="";for(let u of a){if(u===" "){s&&(s+=u);continue}let l=s+u;s&&e.textWidth(l)>r?(i.push(s.trimEnd()),s=u):s=l}s.trimEnd()&&i.push(s.trimEnd())}else{let s="";for(let u of a.split(" ")){if(!u)continue;let l=s?s+" "+u:u;s&&e.textWidth(l)>r?(i.push(s),s=u):s=l}s&&i.push(s)}}return i}static _getLeading(e){let n=e.textLeading();return typeof n=="number"&&n>0?n:e.textSize()*1.25}textBox(e,n,r,i,a){if(!e)return"";let o=this._p,s=this._columns,u=this._columnGutter,l=(i-u*(s-1))/s,d=t._getLeading(o),c=o.textAscent(),f=Math.max(1,Math.floor((a-c)/d)+1),g=t._wrapText(o,e,l),h=0,p=this._rtl?Array.from({length:s},(b,m)=>s-1-m):Array.from({length:s},(b,m)=>m),v=o.drawingContext.direction;this._rtl&&(o.drawingContext.direction="rtl");for(let b of p){if(h>=g.length)break;let m=n+b*(l+u),P=this._rtl?m+l:m;for(let y=0;y<f&&h<g.length;y++)o.text(g[h],P,r+c+y*d),h++}return this._rtl&&(o.drawingContext.direction=v),g.slice(h).join(`
`)}};typeof p5<"u"&&p5.registerAddon(function(t,e){e.createBook=function(n,r,i,a,o){return new Vt(this,n,r,i,a,o)}});})();
/*! d3-array
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
*/
/*! d3-contour
Copyright 2012-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
*/
/*! internmap
Copyright 2021 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
*/
/*! simplify-js
Copyright (c) 2017, Vladimir Agafonkin
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are
permitted provided that the following conditions are met:

   1. Redistributions of source code must retain the above copyright notice, this list of
      conditions and the following disclaimer.

   2. Redistributions in binary form must reproduce the above copyright notice, this list
      of conditions and the following disclaimer in the documentation and/or other materials
      provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY
EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE
COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)
HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR
TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/
/*! fonteditor-core
The MIT License (MIT)

Copyright (c) 2014 ecomfe

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
