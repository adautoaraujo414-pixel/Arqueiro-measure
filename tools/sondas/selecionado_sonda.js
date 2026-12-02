/* Sonda (§12, 02/12): com um ELETRODOMÉSTICO ou um PAINEL de parede selecionado, clica em cada botão/caixa dos controles dele e diz se mudou OUTRA coisa
   (módulos, outros eletros, outros painéis, pedras, parede). O próprio item selecionado mudar é o efeito direto. Só mede; volta o projeto depois de cada clique.
   Entrada: var QUAL='eletro' | 'painel'. */
window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})},R={qual:QUAL,achados:[],n:0,erros:[]};var MSG=[];window.toast=function(t){MSG.push(String(t))};window.ambMsg=function(t){MSG.push(String(t))};window.confirm=function(t){MSG.push('PERGUNTA: '+t);return false};
var T=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(t&&t.n===n&&!r)r=t})});return JSON.parse(JSON.stringify(r))};
loadState(initLimpo());S.env='cozinha';S.room='cozinha';S.W=4000;S.H=2700;draw();newTpl(T('Balcão 2 portas'));await W(200);newTpl(T('Aéreo 2 portas'));await W(300);
var g1=apAdd('geladeira',0);if(S.fr.indexOf(g1)<0)S.fr.push(g1);g1.x=2400;var g2=apAdd('geladeira',0);if(S.fr.indexOf(g2)<0)S.fr.push(g2);g2.x=3200;
var p1=rpNew({x:1100,b:900,w:600,h:800}),p2=rpNew({x:1800,b:900,w:500,h:800});if(S.rp.indexOf(p1)<0)S.rp.push(p1);if(S.rp.indexOf(p2)<0)S.rp.push(p2);draw();await W(200);
var selId=QUAL==='eletro'?g1.id:p1.id,snap0=JSON.stringify(snapState());
var seleciona=async function(){loadState(JSON.parse(snap0));if(QUAL==='eletro'){S.m=S.mods[0];draw();try{panel()}catch(_){}var ta=[].filter.call(document.querySelectorAll('#tabs > *'),function(x){return /Eletrodom/.test(x.textContent)})[0];if(ta)ta.click();await W(60);SELAP=selId;LAST='ap';showBox();draw();showBox()}else{S.m=null;RPSEL=selId;LAST='rp';try{showBox()}catch(_){}draw();try{panel()}catch(_){}var te=[].filter.call(document.querySelectorAll('#tabs > *'),function(x){return /Ripado|Painéis/.test(x.textContent)})[0];if(te)te.click()}await W(80)};
var vis=function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0};
var sig=function(e){return e.tagName+'|'+[].map.call(e.attributes,function(a){return /^data-/.test(a.name)?a.name+'='+a.value:''}).filter(Boolean).sort().join('|')};
var estado=function(){var sn=snapState(),o={mods:JSON.stringify(sn.mods),parede:sn.W+'x'+sn.H,nfr:(sn.fr||[]).length,nrp:(sn.rp||[]).length};['stones','fr','rp','ops'].forEach(function(k){(sn[k]||[]).forEach(function(x,i){var id=x&&x.id!==undefined?x.id:i;if(String(id)!==String(selId))o[k+'#'+id]=JSON.stringify(x)})});return o};
await seleciona();var base=[].filter.call(document.querySelectorAll('button,input[type=checkbox]'),function(e){return vis(e)&&!e.disabled&&!e.closest('.bar')&&!e.closest('#tabs')&&sig(e).indexOf('data-')>0}).map(sig).filter(function(x,i,a){return a.indexOf(x)===i});
/* só os controles que aparecem por causa da seleção: tira os que existem sem nada selecionado */
loadState(JSON.parse(snap0));SELAP=0;RPSEL=0;LAST='';try{showBox()}catch(_){}draw();try{panel()}catch(_){}await W(80);var sem=[].filter.call(document.querySelectorAll('button,input[type=checkbox]'),function(e){return vis(e)}).map(sig);
var sigs=base.filter(function(x){return sem.indexOf(x)<0});if(QUAL==='eletro'){/* o quadro do eletro (#itbox) */await seleciona();sigs=[].filter.call(document.querySelectorAll('#itbox button,#itbox input[type=checkbox]'),function(e){return vis(e)&&!e.disabled}).map(sig).filter(function(x,i,a){return a.indexOf(x)===i})}R.controles=sigs.length;
for(var si=0;si<sigs.length;si++){try{await seleciona();var e=null;[].forEach.call(document.querySelectorAll('button,input[type=checkbox]'),function(x){if(!e&&vis(x)&&sig(x)===sigs[si])e=x});if(!e)continue;
  var rot=(e.textContent.trim()||((e.closest('label,.chk,div')||{}).textContent||'').trim()).replace(/\s+/g,' ').slice(0,50),E0=estado();MSG=[];e.click();await W(100);var E1=estado(),d=[];R.n++;
  Object.keys(E0).forEach(function(k){if(E1[k]!==E0[k])d.push(k==='mods'?'MÓDULOS mudaram':/^n/.test(k)||k==='parede'?k+' '+E0[k]+'→'+E1[k]:k+(k in E1?' mudou':' saiu'))});
  if(d.length)R.achados.push({botao:rot,sig:sigs[si].slice(0,60),mudou:d.join(' ; ').slice(0,200),msg:(MSG[0]||'').slice(0,110)})}catch(er){R.erros.push(sigs[si].slice(0,50)+' '+String(er).slice(0,80))}}
return JSON.stringify(R);
