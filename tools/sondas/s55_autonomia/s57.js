(async function(){window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};window.toast=function(){};var o={};
var FX=['geladeira','forno','microondas','coifa','depurador','lavaloucas','airfryer','tv'];
FX.forEach(function(t){if(!APM[t])return;var ms=APM[t].m.map(function(m){return m[0]});var col=[];ms.forEach(function(a,i){ms.forEach(function(b,j){if(i!==j&&b.indexOf(a)===0)col.push(JSON.stringify(b)+' começa com '+JSON.stringify(a)+(i<j?' (o de cima ganha)':''))})});o[t]={modelos:ms.length,colisoes:col.slice(0,6)}});
/* projeto antigo: eletro do modelo com outra medida (catálogo mudou depois) */
loadState(initLimpo());S.env='cozinha';S.W=3600;S.H=2700;S.mods=[];draw();await W(100);
var M=APM.geladeira.m[0];var f={id:1,t:'geladeira',nome:M[0],w:M[1]+40,h:M[2]-30,d:M[3],x:100,b:0,c:'#ccc'};S.fr=[f];var J=JSON.stringify(snapState().fr);
var st=JSON.parse(JSON.stringify(snapState()));loadState(st);await W(50);var a1=JSON.stringify(snapState().fr);draw();await W(50);var a2=JSON.stringify(snapState().fr);try{__build()}catch(e){}var a3=JSON.stringify(snapState().fr);
o.antigo={modelo:M,gravado:[M[1]+40,M[2]-30,M[3]],depois_de_abrir:a1===J?'igual':JSON.parse(a1)[0]&&[JSON.parse(a1)[0].w,JSON.parse(a1)[0].h,JSON.parse(a1)[0].d],depois_do_draw:a2===J?'igual':[JSON.parse(a2)[0].w,JSON.parse(a2)[0].h],depois_do_3d:a3===J?'igual':[JSON.parse(a3)[0].w,JSON.parse(a3)[0].h]};
return JSON.stringify(o,null,1)})()
