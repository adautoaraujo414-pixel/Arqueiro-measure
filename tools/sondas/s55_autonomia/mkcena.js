/* constrói o ambiente como um projeto salvo (cada módulo nasce sozinho, depois parede/posição) */
window.__mkCena=async function(A){var W=function(t){return new Promise(function(r){setTimeout(r,t)})};
var T=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(!r&&t&&!t.act&&(t.n===n||(n instanceof RegExp&&n.test(t.n))))r=t})});if(!r)throw new Error('sem modelo '+n);return JSON.parse(JSON.stringify(r))};
var um=async function(nome,o,corner){loadState(initLimpo());S.env='cozinha';S.room='cozinha';S.W=6000;S.H=2700;S.mods=[];draw();newTpl(T(nome));var m=S.mods[0];if(corner){S.m=m;S.tab=0;draw();panel();await W(50);document.querySelector('#bd [data-corner="'+corner+'"]').click();await W(150);m=S.mods[0]}var j=JSON.parse(JSON.stringify(m));Object.assign(j,o||{});return j};
var mods=[];
if(A==='L'){mods.push(await um('Balcão 2 portas',{x:5},'e'));mods.push(await um('Balcão 2 portas',{x:905}));mods.push(await um('Balcão porta + gavetas',{x:1805}));
 var cd=await um('Balcão 2 portas',{},'d');cd.x=4195-cd.w;mods.push(cd);mods.push(await um('Aéreo 2 portas',{x:1200}));mods.push(await um('Aéreo 2 portas',{x:2300}));
 mods.push(await um('Balcão 2 portas',{wing:'e',x:905,espE:1}));mods.push(await um('Balcão 1 porta',{wing:'e',x:1805,espE:1}));mods.push(await um('Aéreo 2 portas',{wing:'e',x:1000,espE:1}));
 mods.push(await um('Balcão porta + gavetas',{wing:'d',x:905}));mods.push(await um('Armário alto 2 portas',{wing:'d',x:2000}))}
else{var c1=await um(/^Balcão canto cego · cego na esquerda/,{x:5});var c2=await um(/^Balcão canto cego · cego na direita/,{});c2.x=4195-c2.w;mods.push(c1,c2);mods.push(await um('Balcão 2 portas',{x:5+c1.w}));
 mods.push(await um('Balcão 2 portas',{wing:'e',x:566,espE:1}));mods.push(await um('Balcão porta + gavetas',{wing:'d',x:566}));mods.push(await um('Aéreo 2 portas',{wing:'d',x:600}))}
var st=JSON.parse(JSON.stringify(initLimpo()));st.env='cozinha';st.room='cozinha';st.W=4200;st.H=2700;st.RD=3200;st.wl={L:'p',R:'p'};st.mods=mods;st.mi=-1;loadState(st);draw();await W(400);return S.mods.length};
