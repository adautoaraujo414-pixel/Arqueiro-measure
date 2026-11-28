(async function(){
window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var TRSRC=window.__TRSRC;(0,eval)(TRSRC);
var ts0=window.toast;var TL=[];
var can=function(o){return JSON.stringify(o,function(k,v){return v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce(function(a,x){a[x]=v[x];return a},{}):v})};
var semSel=function(o){delete o.m;delete o.mi;return o};var snap=function(){var w=(typeof wvCur==='function')?wvCur():null;if(w)__wvCanon();try{return semSel(JSON.parse(can(snapState())))}finally{if(w)__wvTo(w)}};
var diff=function(a,b,p,out){if(out.length>14)return;if(JSON.stringify(a)===JSON.stringify(b))return;if(typeof a!=='object'||typeof b!=='object'||a===null||b===null||Array.isArray(a)!==Array.isArray(b)){out.push(p+'='+JSON.stringify(a===undefined?'∅':a).slice(0,60)+'→'+JSON.stringify(b===undefined?'∅':b).slice(0,60));return}if(Array.isArray(a)&&a.length!==b.length){out.push(p+'.length='+a.length+'→'+b.length)}var ks={};Object.keys(a).forEach(function(k){ks[k]=1});Object.keys(b).forEach(function(k){ks[k]=1});Object.keys(ks).forEach(function(k){diff(a[k],b[k],p+'.'+k,out)})};
var pick=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(!r&&t&&!t.act&&(t.n===n||(n instanceof RegExp&&n.test(t.n))))r=t})});return r?JSON.parse(JSON.stringify(r)):null};
var cenas=[];
var add=function(nome,f){cenas.push({nome:nome,f:f})};
var demo=function(fn){return async function(){loadState(initLimpo());window[fn]();await W(600);window.toast=function(t){TL.push(String(t))}}};
['demoScene','demoSala','demoCloset','demoLed','demoCores','demoMat'].forEach(function(fn){if(typeof window[fn]==='function')add(fn,demo(fn))});
add('cena L (canto L E/D + asas)',async function(){await __mkCena('L')});
add('cena C (cantos cegos)',async function(){await __mkCena('C')});
/* fora do padrão: como um projeto antigo/importado mexido fora do app */
var fora=function(nome,mut){add(nome,async function(){await demo('demoScene')();var st=JSON.parse(JSON.stringify(snapState()));mut(st);loadState(st);await W(200)})};
fora('módulo passando da parede',function(st){var m=st.mods.filter(function(m){return !m.wing&&!m.corner})[0];m.x=st.W-m.w/2});
fora('vizinhos sobrepostos',function(st){var a=st.mods.filter(function(m){return !m.wing&&!m.corner&&!m.sup});if(a.length>1)a[1].x=a[0].x+100});
fora('módulo mais alto que o pé-direito',function(st){var m=st.mods.filter(function(m){return m.sup})[0]||st.mods[0];m.h=st.H+200});
fora('módulo abaixo do chão',function(st){st.mods[0].b=-150});
fora('parede menor que os móveis',function(st){st.W=Math.round(st.W*0.6)});
fora('pedra maior que a parede',function(st){(st.stones||[]).forEach(function(s){s.w=st.W+800;s.x=-200})});
fora('projeto antigo sem campos novos',function(st){st.mods.forEach(function(m){['cgDivP','cgPratD','cnPassa','une','uneK','fitaMan','mold','tlPx','espE','espD','tp','tpAuto'].forEach(function(k){delete m[k]})});delete st.teto});
add('asa passando da parede lateral',async function(){await __mkCena('L');var st=JSON.parse(JSON.stringify(snapState()));st.mods.filter(function(m){return m.wing})[0].x=(st.RD||3200)-200;loadState(st);await W(200)});
add('asas sobrepostas',async function(){await __mkCena('L');var st=JSON.parse(JSON.stringify(snapState()));var a=st.mods.filter(function(m){return m.wing==='e'&&!m.sup});if(a.length>1)a[1].x=a[0].x+50;loadState(st);await W(200)});
add('canto cego com vizinho em cima',async function(){await __mkCena('C');var st=JSON.parse(JSON.stringify(snapState()));var c=st.mods.filter(function(m){return /cego/i.test(m.n||'')||m.cego})[0];var b=st.mods.filter(function(m){return !m.wing&&!m.sup&&m!==c})[0];if(c&&b)b.x=c.x+100;loadState(st);await W(200)});
fora('largura/altura quebradas',function(st){st.mods[0].w=17.3;st.mods[1].h=333.33;st.mods[2].d=1200});
var out={};var e0=__errs.length;
for(var ci=0;ci<cenas.length;ci++){var C=cenas[ci],R=out[C.nome]={};TL=[];
 try{await C.f()}catch(e){R.ERRO_CENA=String(e).slice(0,120);continue}
 window.toast=function(t){TL.push(String(t))};
 var J=semSel(JSON.parse(can(snapState())));var id='au'+ci;var a=pLoadAll().filter(function(q){return q.id!==id});a.push({id:id,client:{nome:'Sonda '+ci},current:JSON.parse(JSON.stringify(J)),original:JSON.parse(JSON.stringify(J)),updated:Date.now()});pSaveAll(a);
 loadState(initLimpo());draw();await W(100);
 var passo=async function(nome,f){TR.log={};TR.on=true;var t0=TL.length;try{await f()}catch(e){R[nome]={ERRO:String(e).slice(0,160)};TR.on=false;return}TR.on=false;var d=[];diff(J,snap(),'',d);var tr=Object.keys(TR.log).map(function(k){return TR.log[k].n+'× '+k+' '+TR.log[k].ex.slice(0,60)}).slice(0,10);if(d.length||tr.length)R[nome]={dif:d,quem:tr,avisos:TL.slice(t0).slice(0,3)}};
 await passo('abrir',async function(){arqueOpenClient(id);draw();await W(400);hookAll();hook(S,'S')});
 await passo('draw x3',async function(){draw();draw();draw();await W(100)});
 await passo('escolher cada módulo',async function(){for(var i=0;i<S.mods.length;i++){S.m=S.mods[i];draw();panel();await W(20)}S.m=null;draw()});
 await passo('abas do módulo',async function(){var m=S.mods.filter(function(m){return !m.corner})[0];if(!m)return;S.m=m;draw();panel();await W(50);var tb=[].slice.call(document.querySelectorAll('#tabs button, #tabs [data-tab]'));for(var i=0;i<tb.length;i++){var b=document.querySelectorAll('#tabs button, #tabs [data-tab]')[i];if(b)b.click();await W(60)}var t0=document.querySelectorAll('#tabs button, #tabs [data-tab]')[0];if(t0)t0.click();await W(50)});
 await passo('paredes e → d → f',async function(){for(const w of ['e','d','f']){wvGo(w);await W(150);hookAll()}});
 await passo('3D abrir/girar/zoom/fechar',async function(){var b=document.getElementById('b3d');if(b)b.click();await W(900);var cv=document.querySelector('#v3d canvas');if(cv){var r=cv.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;var ev=function(t,xx,yy){cv.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:xx,clientY:yy,pointerId:1,pointerType:'mouse',buttons:t==='pointerup'?0:1}))};ev('pointerdown',x,y);for(var k=1;k<6;k++){ev('pointermove',x+k*30,y+k*10);await W(16)}ev('pointerup',x+150,y+50);for(var k=0;k<4;k++){cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,clientX:x,clientY:y,deltaY:-120}));await W(30)}}await W(300);if(b)b.click();await W(300)});
 await passo('Ajustes abrir e fechar sem mudar',async function(){stdOpen();await W(300);try{ajustes()}catch(_){}await W(100);document.getElementById('stdm').hidden=true;draw();await W(100)});

 var clk=async function(id,ms){var b=document.getElementById(id);if(b&&!b.hidden&&b.offsetParent!==null){b.click();await W(ms||300);return 1}return 0};
 await passo('2D zoom + roda + centralizar',async function(){await clk('zi',80);await clk('zi',80);await clk('zo',80);var sv=document.getElementById('svg');if(sv){var r=sv.getBoundingClientRect();for(var k=0;k<3;k++){sv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,deltaY:-100}));await W(40)}}await clk('zr',100)});
 await passo('planta abrir/fechar',async function(){await clk('plv',400);await clk('plv',300)});
 await passo('lista de corte abrir/fechar',async function(){await clk('cutb',1200);await clk('cutx',200)});
 await passo('valores abrir/fechar',async function(){await clk('vlb',800);await clk('vlx',200)});
 await passo('configurações abrir/fechar',async function(){await clk('prb',500);await clk('prx',200)});
 await passo('clientes abrir/fechar',async function(){await clk('clb',500);await clk('clx',200)});
 await passo('Ajustes salvar sem mudar nada',async function(){stdOpen();await W(300);stdSave();await W(300);draw();await W(100)});
 await passo('esperar timers 2,5 s',async function(){await W(2500)});
 await passo('salvar',async function(){saveNow();await W(100);var p=pLoadAll().filter(function(q){return q.id===id})[0];var d=[];diff(J,semSel(JSON.parse(can(p.current))),'',d);if(d.length)R['salvo no arquivo']=d});
 await passo('reabrir',async function(){arqueOpenClient(id);draw();await W(400);hookAll()});
 if(!Object.keys(R).length)out[C.nome]='igual em todos os passos';
}
window.toast=ts0;out.erros_js=__errs.slice(e0).slice(0,8).map(function(e){return String(e.m||e.msg||e).slice(0,140)});
return JSON.stringify(out,null,1)})()
