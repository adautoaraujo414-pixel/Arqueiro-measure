/* Sonda de opções (§12, 02/12): em cada aba do painel clica em cada caixa de marcar e diz o que mudou no projeto além dela. Só mede; volta o projeto depois de cada clique. */
window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})},R={mod:NOME,opcoes:[],erros:[],n:0};var MSG=[];window.toast=function(t){MSG.push(String(t))};window.ambMsg=function(t){MSG.push(String(t))};window.confirm=function(t){MSG.push('PERGUNTA: '+t);return false};
var T=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(t&&t.n===n&&!r)r=t})});return JSON.parse(JSON.stringify(r))};
loadState(initLimpo());S.env=AMB;S.room=AMB;S.W=4000;S.H=2700;draw();newTpl(T('Balcão 2 portas'));await W(200);newTpl(T(NOME));await W(300);S.m=S.mods[S.mods.length-1];if(!S.m||S.mods.length<2){R.erros.push('não criou');return JSON.stringify(R)}draw();panel();await W(150);
var mi=S.mods.indexOf(S.m),snap0=JSON.stringify(snapState());
var volta=async function(tab){loadState(JSON.parse(snap0));S.m=S.mods[mi];draw();panel();await W(20);var te=document.querySelectorAll('#tabs > *')[tab];if(te){te.click();await W(40)}};
var sig=function(e){return [].map.call(e.attributes,function(a){return /^data-/.test(a.name)?a.name+'='+a.value:''}).filter(Boolean).sort().join('|')};
var rot=function(e){var l=e.closest('label,.chk,div');return ((l&&l.textContent)||'').replace(/\s+/g,' ').trim().slice(0,60)};
var vis=function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0};
var plano=function(o,p,out){if(o&&typeof o==='object'){Object.keys(o).forEach(function(k){plano(o[k],p+'.'+k,out)})}else out[p]=o;return out};
var estado=function(){var sn=snapState();return {eu:plano(sn.mods[mi],'',{}),viz:JSON.stringify(sn.mods.filter(function(x,i){return i!==mi})),n:sn.mods.length}};
var nt=document.querySelectorAll('#tabs > *').length;
for(var tb=0;tb<nt;tb++){await volta(tb);var tabN=((document.querySelectorAll('#tabs > *')[tb]||{}).textContent||'').trim();
 var SEL=(typeof SEG!=='undefined'&&SEG)?'.stc button,select':'input[type=checkbox]';var sigs=[].filter.call(document.querySelectorAll(SEL),function(e){return vis(e)&&!e.disabled&&!e.closest('.bar')&&sig(e)&&!(e.tagName==='BUTTON'&&/\bon\b/.test(e.className))}).map(sig).filter(function(x,i,a){return a.indexOf(x)===i});
 for(var si=0;si<sigs.length;si++){try{var e=null;[].forEach.call(document.querySelectorAll(SEL),function(x){if(!e&&vis(x)&&sig(x)===sigs[si])e=x});if(!e)continue;
   var r0=e.tagName==='BUTTON'?(e.textContent.trim().slice(0,40)+' ['+rot(e.parentElement).slice(0,30)+']'):rot(e),on0=e.checked,E0=estado();MSG=[];if(e.tagName==='SELECT'){var oi=e.selectedIndex;e.selectedIndex=(oi+1)%Math.max(1,e.options.length);r0+=' → '+(e.options[e.selectedIndex]||{}).text;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}else e.click();await W(90);var E1=estado(),dif=[];
   Object.keys(E1.eu).forEach(function(k){if(E1.eu[k]!==E0.eu[k])dif.push(k.slice(1)+': '+E0.eu[k]+'→'+E1.eu[k])});Object.keys(E0.eu).forEach(function(k){if(!(k in E1.eu))dif.push(k.slice(1)+': '+E0.eu[k]+'→(saiu)')});
   var viz=E1.viz!==E0.viz,qt=E1.n!==E0.n;R.n++;
   /* interessa: mexeu no vizinho, mudou quantidade de módulos, ou mudou medida/posição/outra opção junto */
   var outras=dif.filter(function(d){return /^(w|h|d|x|b|zo): /.test(d)||/: true→(false|\(saiu\))/.test(d)||/: (1|\d+)→\(saiu\)/.test(d)});
   if((typeof SEG!=='undefined'&&SEG)?(viz||qt||dif.some(function(d){return /^(w|h|d|x|b|zo): /.test(d)})||!dif.length):(viz||qt||dif.length>1||!dif.length))R.opcoes.push({aba:tabN,op:sigs[si].slice(0,40),rot:r0,estava:on0?'ligada':'desligada',nd:dif.length,dif:dif.slice(0,8).join(' ; ').slice(0,300),viz:viz,qt:qt,msg:(MSG[0]||'').slice(0,120),sus:(typeof SEG!=='undefined'&&SEG)?(viz||qt||dif.some(function(d){return /^(w|h|d|x|b|zo): /.test(d)})):(outras.length>(on0?1:0)||viz||qt||!dif.length)});
  }catch(er){R.erros.push(tabN+' '+sigs[si]+' '+String(er).slice(0,80))}
  await volta(tb)}}
return JSON.stringify(R);
