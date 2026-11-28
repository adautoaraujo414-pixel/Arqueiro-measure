(async function(){window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var TL=[];window.toast=function(t){TL.push(String(t))};var o={};
var pick=function(re){var t=null;CATS.forEach(function(c){(c.it||[]).forEach(function(it){var q=typeof it==='number'?TPL[it]:it;if(!t&&q&&!q.act&&re.test(q.n))t=q})});return t?JSON.parse(JSON.stringify(t)):null};
/* (a) projeto salvo antes: balcão de canto com moldura ligada */
await __mkCena('L');var st=JSON.parse(JSON.stringify(snapState()));var c=st.mods.filter(function(m){return m.corner&&!m.sup})[0];c.mold=true;var J=JSON.stringify(st);TL=[];loadState(JSON.parse(J));draw();await W(200);
var c2=S.mods.filter(function(m){return m.corner&&!m.sup})[0];o.a_moldura_canto={gravado:true,depois_de_abrir:c2.mold,avisos:TL.slice(0,3)};
/* (c) cooktop com medida diferente do modelo (catálogo mudou / arquivo importado) */
loadState(initLimpo());demoScene();await W(500);draw();
var cm=COOKM[0];o.c_modelo={id:cm.id,w:cm.w,d:cm.d};var sts=S.stones||[];o.c_pedras=sts.length;
if(sts.length){sts[0].items=sts[0].items||[];sts[0].items.push({k:'cook',cm:cm.id,w:cm.w-40,d:cm.d+20,x:50,y:10});var J2=JSON.stringify(snapState().stones);var s2=JSON.parse(JSON.stringify(snapState()));TL=[];loadState(s2);draw();await W(100);var it=S.stones[0].items.filter(function(i){return i.k==='cook'})[0];o.c_cooktop={gravado:[cm.w-40,cm.d+20,50,10],depois_de_abrir:[it.w,it.d,it.x,it.y],avisos:TL.slice(0,2)}}
/* (b) vista sozinha (SOLO2) com módulo fora do lugar */
loadState(initLimpo());demoScene();await W(500);var s3=JSON.parse(JSON.stringify(snapState()));var k=s3.mods.findIndex(function(m){return !m.wing&&!m.corner&&!m.sup});s3.mods[k].x=s3.W-200;s3.mods[k+1]&&(s3.mods[k+1].x=s3.mods[k].x-100);loadState(s3);draw();await W(100);var J3=JSON.stringify(snapState().mods);window.SOLO2=S.mods[k];draw();await W(100);draw();window.SOLO2=null;draw();var d3=JSON.stringify(snapState().mods);o.b_solo_mudou=d3!==J3;if(d3!==J3){var A=JSON.parse(J3),B=JSON.parse(d3);o.b_dif=[];A.forEach(function(a,i){Object.keys(a).forEach(function(kk){if(JSON.stringify(a[kk])!==JSON.stringify(B[i]&&B[i][kk]))o.b_dif.push(i+'.'+kk+':'+JSON.stringify(a[kk]).slice(0,30)+'→'+JSON.stringify(B[i]&&B[i][kk]).slice(0,30))})})}
return JSON.stringify(o,null,1)})()
