(async function(){var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};window.MINI3OFF=1;PR.setupDone=1;
var T=function(n){var r=null;CATS.forEach(function(k){(k.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(!r&&t&&!t.act&&t.n===n)r=t})});return JSON.parse(JSON.stringify(r))};
S.stones=[];S.stw=[];S.st=null;S.items=[];S.rp=[];S.fr=[];S.ops=[];S.env='cozinha';S.room='cozinha';S.W=1000;S.H=1200;S.mods=[];newTpl(T('Porta-tempero'));var m=S.mods[0];m.x=400;m.v[0].open=true;S.m=m;draw();panel();open3D();await W(500);
window.FOTO1=async function(){window.T3MODE='';try{t3ModeRender()}catch(_){}SEL3=null;__cam(0.6,0.45,1.5);__build();await W(300);return 'pose 1'};
window.FOTO2=async function(){window.T3MODE='peca';try{t3ModeRender()}catch(_){}__cam(0.6,0.45,1.5);__build();var g=__boxes().filter(function(q){return /^0:Régua \(porta tempero\)/.test(q.nm||'')}).sort(function(a,b){return b.y1-a.y1})[0];var p=__p3((g.x0+g.x1)/2,g.y1-3,(g.z0+g.z1)/2);SEL3=null;__sel3(p[0],p[1]);await W(300);return SEL3?SEL3.pk:'nada'};
return await FOTO1()})()
