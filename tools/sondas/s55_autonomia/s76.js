(async function(){var W=function(t){return new Promise(function(r){setTimeout(r,t)})};window.MINI3OFF=1;PR.setupDone=1;var TL=[];window.toast=function(t){TL.push(String(t))};var o={};
var T=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(!r&&t&&!t.act&&t.n===n)r=t})});return JSON.parse(JSON.stringify(r))};
loadState(initLimpo());S.env='cozinha';S.room='cozinha';S.W=6000;S.H=2700;S.mods=[];draw();for(var i=0;i<3;i++){var t=T('Balcão 2 portas');newTpl(t);await W(50)}draw();await W(200);
o.mods=S.mods.map(function(m){return 'x'+m.x+' w'+m.w+' d'+m.d+' tl'+(m.tl?1:0)+' tr'+(m.tr?1:0)+' lt'+lt(m)+' rt'+rt(m)+' rodRF'+rodRF(m)+' rod'+m.rodMm});
o.sug=(window.libSug&&libSug())?libSug().tipo:'-';o.toasts=TL.slice(-3);
__build();var bx=__boxes();var m0=S.mods[0];o.tamp=bx.filter(function(b){return /^0:Tamponamento/.test(String(b.nm))}).map(function(b){return String(b.nm).split(':')[1]+' x'+Math.round(b.x0)+'..'+Math.round(b.x1)+' y'+Math.round(b.y0)+'..'+Math.round(b.y1)+' z'+Math.round(b.z0)+'..'+Math.round(b.z1)});
o.rod=bx.filter(function(b){return /^0:Rodapé \(pedestal\)$/.test(String(b.nm))&&!b.pf}).map(function(b){return 'x'+Math.round(b.x0)+'..'+Math.round(b.x1)+' y'+Math.round(b.y0)+'..'+Math.round(b.y1)+' z'+Math.round(b.z0)+'..'+Math.round(b.z1)});
var P=partsOf(m0).filter(function(p){return /^Tamponamento/.test(p.name)}).map(function(p){return p.name+' '+p.cl+'×'+p.cw+' · '+(p.note||'').slice(0,80)});o.tampPartes=P;
return JSON.stringify(o,null,1)})()
