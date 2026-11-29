/* d02 · PROVA DE IGUALDADE DO 3D (P04 · otimização sem perder precisão) · Claude 4
   Para cada modelo do catálogo (sozinho) e para os projetos P/M/G da d01: monta, abre o 3D e tira uma impressão digital de TODAS as caixas do 3D
   (__boxes(): posição, medida, nome, pk, cor, transparência e todas as marcas). Rodar na versão de antes e na de depois e comparar:
   impressão igual = o 3D é o mesmo, caixa por caixa. Só mede: não muda nada.
   Uso: python3 tools/sondas/rodar.py tools/sondas/d02_caixas_iguais.js --porta P --url ... */
window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};window.ambMsg=function(){};
var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var T=function(n){var it=null;CATS.forEach(function(c){(c.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(!it&&t&&t.n===n&&!t.act)it=t})});if(!it)TPL.forEach(function(t){if(!it&&t&&t.n===n)it=t});return it?JSON.parse(JSON.stringify(it)):null};
var put=function(n,x,wing){var t=T(n);if(!t)return null;var n0=S.mods.length;newTpl(t);if(S.mods.length===n0)return null;var m=S.mods[S.mods.length-1];if(x!==undefined)m.x=x;if(wing)m.wing=wing;return m};
var h=function(s){var a=5381,b=52711;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);a=(a*33)^c;b=(b*33)^c}return (a>>>0).toString(16)+(b>>>0).toString(16)};
var r6=function(v){return typeof v==='number'?Math.round(v*1e6)/1e6:v};
var dig=function(){var B=__boxes();var L=B.map(function(b){var o={};Object.keys(b).sort().forEach(function(k){var v=b[k];if(typeof v==='function')return;o[k]=Array.isArray(v)?v.map(r6):(v&&typeof v==='object')?JSON.stringify(v):r6(v)});return JSON.stringify(o)});return {n:B.length,h:h(L.join('\n'))}};
var OUT={};
async function cen(nome,monta){loadState(initLimpo());monta();S.m=null;draw();open3D();await W(250);re3();await W(30);OUT[nome]=dig();document.getElementById('v3x').click();await W(30)}
var its=[];CATS.forEach(function(c){(c.it||[]).forEach(function(q){var it=typeof q==='number'?TPL[q]:q;if(it&&!it.act&&it.w&&it.h)its.push(it)})});
for(var i=0;i<its.length;i++){var it=its[i];await cen('CAT '+it.n,function(){S.env='livre';S.room='livre';S.W=8000;S.H=3200;draw();newTpl(JSON.parse(JSON.stringify(it)))})}
await cen('P',function(){S.env='cozinha';S.room='cozinha';S.W=3000;S.H=2700;put('Balcão 2 portas',600)});
var montaM=function(){S.env='cozinha';S.room='cozinha';S.W=4200;S.H=2700;var x=0;['Balcão 2 portas','Gaveteiro 4 gavetas','Balcão 2 portas','Balcão 2 portas'].forEach(function(n){var m=put(n,x);if(m)x+=m.w});x=0;['Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas'].forEach(function(n){var m=put(n,x);if(m)x+=m.w});put('Torre quente (forno)',x+50);try{addStone()}catch(_){}try{var g=apAdd('geladeira',0);if(g)g.x=3400}catch(_){}};
await cen('M',montaM);
await cen('G',function(){montaM();S.W=6000;S.RD=4200;try{addWing('e');addWing('d')}catch(_){}var x=0;['Balcão 2 portas','Gaveteiro 4 gavetas','Balcão 2 portas','Balcão 2 portas'].forEach(function(n){var m=put(n,x,'e');if(m)x+=m.w});x=0;['Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas'].forEach(function(n){var m=put(n,x,'e');if(m)x+=m.w});x=0;['Guarda-roupa 2 vãos','Guarda-roupa de correr com torre por dentro'].forEach(function(n){var m=put(n,x,'d');if(m)x+=m.w+10});try{var p=rpNew({x:300,b:0,w:1500,h:2600});if(p)p.wall='d'}catch(_){}draw()});
return JSON.stringify({cenarios:Object.keys(OUT).length,caixas:Object.keys(OUT).reduce(function(s,k){return s+OUT[k].n},0),dig:OUT});
