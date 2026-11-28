(async function(){var W=function(t){return new Promise(function(r){setTimeout(r,t)})};window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};var o={},e0=__errs.length;
var T=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(!r&&t&&!t.act&&t.n===n)r=t})});return JSON.parse(JSON.stringify(r))};
var cut=function(){var r=[];var G=cutGroups();G.ord.forEach(function(k){var g=G.map[k];var nm=(g.names||[]).join('+');if(/^(Base inferior|Rodapé \(pedestal\)|Rodapé traseiro)/.test(nm))r.push(nm.replace('Rodapé (pedestal) contínuo · frente','CONT').replace('Rodapé (pedestal)','frente').replace('Rodapé traseiro (pedestal)','trás').replace('Base inferior','base')+' '+g.L+'×'+g.qty)});return r.sort().join(' | ')};
var b3=function(){__build();var B=__boxes().filter(function(b){return /:Rodapé \(pedestal\)$/.test(String(b.nm))&&!b.pf});return B.map(function(b){return Math.round(Math.max(b.x1-b.x0,b.z1-b.z0))+'@'+Math.round(Math.min(b.x0,b.z0))}).sort().join(',')};
var area=function(){try{var T=budget?null:null}catch(_){}return ''};
var cena=async function(ws,mut,wing){loadState(initLimpo());S.env='cozinha';S.room='cozinha';S.W=6000;S.H=2700;S.RD=4000;S.mods=[];draw();ws.forEach(function(w){var t=T('Balcão 1 porta');t.w=w;newTpl(t)});var x=100;S.mods.forEach(function(m,i){m.x=x;x+=m.w;m.tl=m.tr=false;m.tlM=m.trM=1;if(wing)m.wing=wing});if(mut)mut(S.mods);draw();await W(150);return cut()+' · 3D frentes '+b3()};
o['3x600']=await cena([600,600,600]);
o['3x900']=await cena([900,900,900]);
o['4x900']=await cena([900,900,900,900]);
o['mistas 600+900+450']=await cena([600,900,450]);
o['altura diferente']=await cena([600,600,600],function(M){M[1].rodMm=150});
o['vão vazio']=await cena([600,600,600],function(M){M[2].x+=200});
o['parede esquerda 3x600']=await cena([600,600,600],null,'e');
o['separar o do meio']=await cena([600,600,600],function(M){M[1].rodSep=1});
o['projeto antigo (sem rodCont)']=await (async function(){await cena([600,600,600]);var st=JSON.parse(JSON.stringify(snapState()));st.mods.forEach(function(m){delete m.rodCont});loadState(st);draw();await W(200);var b=document.getElementById('gasug');return cut()+' · aviso '+(b&&!b.hidden?b.textContent.slice(0,160):'nenhum')})();
o.erros=__errs.slice(e0).map(function(e){return String(e.m||e.msg||e).slice(0,120)});return JSON.stringify(o,null,1)})()
