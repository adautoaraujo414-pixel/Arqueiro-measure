window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})},R={mod:NOME,campos:[],desab:[],vazios:[],erros:[]};var MSG=[];window.toast=function(t){MSG.push(String(t))};window.ambMsg=function(t){MSG.push(String(t))};var cf0=window.confirm;window.confirm=function(t){MSG.push('CONFIRM: '+t);return false};window.alert=function(t){MSG.push('ALERT: '+t)};
var T=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(t&&t.n===n&&!r)r=t})});return JSON.parse(JSON.stringify(r))};
loadState(initLimpo());S.env=AMB;S.room=AMB;S.W=4000;S.H=2700;draw();newTpl(T(NOME));await W(300);S.m=S.mods[S.mods.length-1];if(!S.m){R.erros.push('não criou');return JSON.stringify(R)}draw();panel();await W(150);
var mi=S.mods.indexOf(S.m),snap0=JSON.stringify(snapState()),snapIni=snap0;
var volta=async function(tab){loadState(JSON.parse(snap0));S.m=S.mods[mi];draw();panel();await W(20);var te=document.querySelectorAll('#tabs > *')[tab];if(te){te.click();await W(40)}};
var plano=function(o,p,out){if(o&&typeof o==='object'){Object.keys(o).forEach(function(k){plano(o[k],p+'.'+k,out)})}else out[p]=o;return out};var estado=function(){var sn=snapState();return plano({m:sn.mods,r:Object.assign({},sn,{mods:0}),std:(typeof STD==='function'?STD():0)},'',{})};
var sig=function(e){return e.tagName.toLowerCase()+[].map.call(e.attributes,function(a){return /^data-/.test(a.name)?'['+a.name+'="'+a.value+'"]':a.name==='id'?'#'+a.value:''}).join('')};
var rot=function(e){var l=e.closest('label,.row,div');return ((l&&l.textContent)||'').replace(/\s+/g,' ').trim().slice(0,50)};
var vis=function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0};
var raiz=function(){return document.getElementById('pn')||document.getElementById('panel')||document.body};
var nt=document.querySelectorAll('#tabs > *').length;
var campos=async function(tb,tabN,base,suf){
 var sigs=[].filter.call(document.querySelectorAll('input[type=text],input[type=number],input:not([type])'),function(e){return vis(e)&&(!base||base.indexOf(sig(e))<0)&&!e.readOnly&&!e.disabled&&e.id!=='qein'&&!e.closest('.bar')&&/[\d]/.test(e.value||'0')&&!/[A-Za-zÀ-ÿ]{3}/.test(e.value||'')}).map(sig).filter(function(x,i,a){return a.indexOf(x)===i});
 for(var si=0;si<sigs.length;si++){for(var vi=0;vi<VALS.length;vi++){var v=VALS[vi];
  try{var e=null;[].forEach.call(document.querySelectorAll('input'),function(x){if(!e&&vis(x)&&sig(x)===sigs[si])e=x});if(!e){continue}
   var v0=e.value,r0=rot(e),E0=estado();MSG=[];
   e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.blur();await W(60);
   var e2=null;[].forEach.call(document.querySelectorAll('input'),function(x){if(!e2&&vis(x)&&sig(x)===sigs[si])e2=x});var v1=e2?e2.value:'(sumiu)';
   var E1=estado(),dif=[];Object.keys(E1).forEach(function(k){if(E1[k]!==E0[k])dif.push(k.replace(/^\.m\.\d+/,'m')+'='+E1[k])});Object.keys(E0).forEach(function(k){if(!(k in E1))dif.push(k.replace(/^\.m\.\d+/,'m')+' saiu')});
   var num=function(x){return parseFloat(String(x).replace(/\./g,'').replace(',','.'))},nv=num(v);
   var gravou=dif.some(function(d){var x=parseFloat(d.split('=')[1]);return Math.abs(x-nv)<0.01||Math.abs(x-nv*10)<0.01});
   var cls=gravou?'aceitou':(!dif.length?(MSG.length?'recusou com aviso':'RECUSOU CALADO'):(MSG.length?'trocou com aviso':'TROCOU CALADO'));
   if(cls!=='aceitou')R.campos.push({aba:tabN+suf,campo:sigs[si].replace(/^input/,'').slice(0,60),rot:r0,de:v0,dig:v,ficou:v1,cls:cls,msg:(MSG[0]||'').slice(0,110),dif:dif.slice(0,5).join(' ; ').slice(0,160),nd:dif.length});
   else {R.ok=(R.ok||0)+1;if(dif.length>1)(R.efeitos=R.efeitos||[]).push(tabN+suf+' · '+r0+' = '+v+' → '+dif.slice(0,6).join(' ; ').slice(0,200)+' ('+dif.length+')')}
  }catch(er){R.erros.push(tabN+' '+sigs[si]+' '+String(er).slice(0,80))}
  await volta(tb)}}
};
for(var tb=0;tb<nt;tb++){
 await volta(tb);var tabN=(document.querySelectorAll('#tabs > *')[tb]||{}).textContent||('aba'+tb);tabN=tabN.trim();
 /* desabilitados e vazios */
 [].forEach.call(document.querySelectorAll('button:disabled,input:disabled,select:disabled,[aria-disabled="true"]'),function(e){if(vis(e))R.desab.push(tabN+' · '+sig(e).slice(0,70)+' · '+(e.textContent.trim()||rot(e)).slice(0,50))});
 [].forEach.call(document.querySelectorAll('button'),function(e){if(vis(e)&&!e.textContent.trim()&&!e.querySelector('svg,img')&&!e.title&&!e.getAttribute('aria-label'))R.vazios.push(tabN+' · '+sig(e).slice(0,80))});

 if(typeof LIGA==='undefined'||!LIGA){await campos(tb,tabN,null,'')}
 else{var base=[].filter.call(document.querySelectorAll('input'),function(e){return vis(e)}).map(sig);
  var cbs=[].filter.call(document.querySelectorAll('input[type=checkbox]'),function(e){return vis(e)&&!e.disabled&&!e.checked&&!e.closest('.bar')}).map(sig).filter(function(x,i,a){return a.indexOf(x)===i});
  for(var ci=0;ci<cbs.length;ci++){snap0=snapIni;await volta(tb);var cb=null;[].forEach.call(document.querySelectorAll('input[type=checkbox]'),function(x){if(!cb&&vis(x)&&sig(x)===cbs[ci])cb=x});if(!cb)continue;var rc=rot(cb);cb.click();await W(100);snap0=JSON.stringify(snapState());await volta(tb);await campos(tb,tabN,base,' [com "'+rc.slice(0,34)+'" ligada]')}
  snap0=snapIni}
}
R.nAbas=nt;return JSON.stringify(R);
