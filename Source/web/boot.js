/* boot.js — ES5, loaded BEFORE the main bundle. Polyfills + visible loading state + on-screen diagnostics (for old WebViews). */
(function(){
 var w=window,d=document,t0=Date.now(),stepName='start',finished=false;
 function def(o,n,f){if(!o[n]){try{Object.defineProperty(o,n,{value:f,configurable:true,writable:true});}catch(e){o[n]=f;}}}
 if(!w.globalThis)w.globalThis=w;
 def(Array.prototype,'flat',function(dp){dp=dp===undefined?1:dp;var r=[];(function f(a,k){for(var i=0;i<a.length;i++){if(Array.isArray(a[i])&&k>0)f(a[i],k-1);else r.push(a[i]);}})(this,dp);return r;});
 def(Array.prototype,'flatMap',function(fn,th){return Array.prototype.map.call(this,fn,th).flat(1);});
 def(Array.prototype,'at',function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return this[i];});
 def(String.prototype,'at',function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return this.charAt(i);});
 def(Object,'fromEntries',function(it){var o={};for(var e of it)o[e[0]]=e[1];return o;});
 def(Object,'entries',function(o){return Object.keys(o).map(function(k){return [k,o[k]];});});
 def(Object,'values',function(o){return Object.keys(o).map(function(k){return o[k];});});
 def(String.prototype,'replaceAll',function(a,b){return a instanceof RegExp?this.replace(a,b):this.split(a).join(b);});
 def(String.prototype,'padStart',function(n,s){s=s===undefined?' ':String(s);var r=String(this);while(r.length<n)r=s+r;return r.slice(-Math.max(n,this.length));});
 def(Promise,'allSettled',function(ps){return Promise.all(Array.from(ps).map(function(p){return Promise.resolve(p).then(function(v){return {status:'fulfilled',value:v};},function(e){return {status:'rejected',reason:e};});}));});
 def(Promise.prototype,'finally',function(f){var P=this.constructor;return this.then(function(v){return P.resolve(f()).then(function(){return v;});},function(e){return P.resolve(f()).then(function(){throw e;});});});
 def(Element.prototype,'replaceChildren',function(){while(this.firstChild)this.removeChild(this.firstChild);for(var i=0;i<arguments.length;i++)this.appendChild(typeof arguments[i]==='string'?d.createTextNode(arguments[i]):arguments[i]);});
 if(!w.WeakRef){w.WeakRef=function(o){this._o=o;};w.WeakRef.prototype.deref=function(){return this._o;};}
 if(!w.FinalizationRegistry){w.FinalizationRegistry=function(){};w.FinalizationRegistry.prototype.register=function(){};w.FinalizationRegistry.prototype.unregister=function(){};}
 if(!Math.trunc)Math.trunc=function(x){return x<0?Math.ceil(x):Math.floor(x);};
 function el(i){return d.getElementById(i);}
 function chrome(){var m=/Chrome\/(\d+)/.exec(navigator.userAgent);return m?m[1]:'?';}
 function webgl(){try{var c=d.createElement('canvas');var g2=!!(w.WebGL2RenderingContext&&c.getContext('webgl2'));var g1=!!(c.getContext('webgl')||c.getContext('experimental-webgl'));return 'WebGL2='+g2+' WebGL1='+g1;}catch(e){return 'WebGL=error';}}
 function diag(extra){return 'Step: '+stepName+'\nTime: '+((Date.now()-t0)/1000).toFixed(1)+'s\nChrome/WebView: '+chrome()+'\n'+webgl()+'\nScreen: '+w.innerWidth+'x'+w.innerHeight+' @'+(w.devicePixelRatio||1)+'\nUA: '+navigator.userAgent+(extra?'\n\n'+extra:'');}
 function show(extra){var b=el('boot'),p=el('bootdiag');if(b)b.className='';if(p)p.textContent=diag(extra);}
 w.__boot={step:function(s){stepName=s;var m=el('bootmsg');if(m)m.textContent=s+'…';},done:function(){finished=true;var b=el('boot');if(b)b.className='hide';},
  fail:function(where,e){finished=true;var m=el('bootmsg');if(m)m.textContent='Error while: '+stepName;show((e&&(e.stack||e.message))||String(e));}};
 w.addEventListener('error',function(ev){if(finished&&!/boot/.test(stepName))return;show('JS error: '+ev.message+' ('+(ev.filename||'').split('/').pop()+':'+ev.lineno+')');});
 w.addEventListener('unhandledrejection',function(ev){show('Promise error: '+(ev.reason&&(ev.reason.stack||ev.reason.message)||ev.reason));});
 setTimeout(function(){if(!finished){var m=el('bootmsg');if(m)m.textContent='Still loading… (take a screenshot and send it to the developer)';show('Slow start (>12 s).');}},12000);
})();
