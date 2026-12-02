/* Sonda dos Ajustes (§12, 02/12): digita 1 e 99999 em cada campo de número dos Ajustes e diz o que o app fez (aceitou, recusou, trocou; com ou sem aviso) e se algum módulo do projeto mudou. Depois devolve o valor de antes. Só mede. */
window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})},R={campos:[],ok:0,mexeuProjeto:[],naoVoltou:[],erros:[]};var MSG=[];window.toast=function(t){MSG.push(String(t))};window.ambMsg=function(t){MSG.push(String(t))};window.confirm=function(t){MSG.push('PERGUNTA: '+t);return false};
try{demoScene()}catch(e){}draw();await W(300);stdOpen(0);await W(600);
var vis=function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0};
var sig=function(e){return [].map.call(e.attributes,function(a){return (/^data-/.test(a.name)&&!/^data-(kpv|calc|un)$/.test(a.name))||a.name==='id'?a.name+'='+a.value:''}).filter(Boolean).sort().join('|')};
var rot=function(e){var l=e.closest('label'),t='';if(l)t=l.textContent;else if(e.previousElementSibling&&e.previousElementSibling.tagName==='LABEL')t=e.previousElementSibling.textContent;else{var p=e.closest('.g,.chk,div');t=p?p.textContent:''}return String(t).replace(/\s+/g,' ').trim().slice(0,56)};
var acha=function(s){var r=null;[].forEach.call(document.querySelectorAll('#stdm input'),function(x){if(!r&&x.type==='text'&&vis(x)&&sig(x)===s)r=x});return r};
var num=function(x){return parseFloat(String(x).replace(/\./g,'').replace(',','.'))};
var poe=async function(s,v){var e=acha(s);if(!e)return null;e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.blur();await W(340);var e2=acha(s);return e2?e2.value:'(sumiu)'};
var sigs=[].filter.call(document.querySelectorAll('#stdm input'),function(e){return e.type==='text'&&vis(e)&&!e.readOnly&&!e.disabled&&sig(e)&&/^-?[\d.,]*$/.test(e.value||'')}).map(sig).filter(function(x,i,a){return a.indexOf(x)===i});R.n=sigs.length;
for(var si=0;si<sigs.length;si++){var e=acha(sigs[si]);if(!e)continue;var v0=e.value,r0=rot(e);
 for(var vi=0;vi<VALS.length;vi++){try{var v=VALS[vi],m0=JSON.stringify(S.mods),w0=S.W+'|'+S.H;MSG=[];var v1=await poe(sigs[si],v);if(v1===null)break;
   var mud=JSON.stringify(S.mods)!==m0,ac=Math.abs(num(v1)-num(v))<0.01,vol=Math.abs(num(v1)-num(v0))<0.01||(v0===''&&v1==='');
   var av=MSG.filter(function(t){return /⚠|não pode|ínimo|áximo|entre|Atenção|inválid|não foi|limite/i.test(t)}).length>0;
   var cls=ac?'aceitou':(vol?(av?'recusou com aviso':'RECUSOU CALADO'):(av?'trocou com aviso':'TROCOU CALADO'));
   if(mud)R.mexeuProjeto.push(r0+' = '+v);
   if(cls==='aceitou')R.ok++;else R.campos.push({campo:sigs[si].slice(0,40),rot:r0,de:v0,dig:v,ficou:v1,cls:cls,msg:(MSG[0]||'').slice(0,110)});
  }catch(er){R.erros.push(sigs[si]+' '+String(er).slice(0,80))}}
 var vb=await poe(sigs[si],v0===''?'':v0);if(vb!==null&&vb!==v0&&!(Math.abs(num(vb)-num(v0))<0.01))R.naoVoltou.push(r0+': era '+v0+', ficou '+vb)}
return JSON.stringify(R);
