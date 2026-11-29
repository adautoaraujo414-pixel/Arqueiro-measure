(async function(){var W=function(t){return new Promise(function(r){setTimeout(r,t)})};window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};var o={};
var T=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(!r&&t&&!t.act&&t.n===n)r=t})});return JSON.parse(JSON.stringify(r))};
loadState(initLimpo());S.env='cozinha';S.W=3600;S.H=2700;S.mods=[];draw();newTpl(T('Balcão 2 portas'));var m=S.mods[0];draw();await W(100);
var J=function(f){try{return JSON.stringify(f()).slice(0,300)}catch(e){return 'ERRO '+String(e).slice(0,80)}};
o.m=J(function(){return {w:m.w,h:m.h,d:m.d,b:m.b,esp:m.esp,rodMm:m.rodMm,folga:m.folga,div:m.div,shv:m.shv,v:m.v.map(function(v){return v.k})}});
o.vaoRanges=J(function(){return vaoRanges(m)});o.vhm=J(function(){return typeof vhm==='function'?vhm(m):'-'});o.vIntH=J(function(){return typeof vIntH==='function'?vIntH(m,0):'-'});
o.vTop=J(function(){return vTop(m)});o.rodH=J(function(){return rodH(m)});o.baseT=J(function(){return baseT(m)});
o.dimExt=J(function(){return dimExt(m)});o.modGaps=J(function(){return window.modGaps?modGaps(m):'-'});o.EMvaos=J(function(){return window.EM&&EM.vaos?EM.vaos(m):'-'});
o.pecas=J(function(){return partsOf(m).slice(0,6).map(function(p){return [p.name,p.x,p.y,p.w,p.h,p.cl,p.cw,p.base&&p.base.d]})});
o.fitaAcab=J(function(){var p=partsOf(m)[0];return window.fitaAcab?fitaAcab(p,m):'-'});
o.boxes=J(function(){__build();return __boxes().filter(function(b){return /^0:/.test(String(b.nm))}).slice(0,3).map(function(b){return [b.nm,b.pk,Math.round(b.x0),Math.round(b.x1),Math.round(b.y0),Math.round(b.y1),Math.round(b.z0),Math.round(b.z1)]})});
o.UN=J(function(){return [typeof UN,window.ARQ_UN,UN.len?UN.len(1234.5):'-',UN.parse?UN.parse('60,5'):'-']});
return JSON.stringify(o,null,1)})()
