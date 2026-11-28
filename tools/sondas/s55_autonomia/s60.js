(async function(){window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var TL=[];window.toast=function(t){TL.push(String(t))};var o={};
var pick=function(re){var t=null;CATS.forEach(function(c){(c.it||[]).forEach(function(it){var q=typeof it==='number'?TPL[it]:it;if(!t&&q&&!q.act&&re.test(q.n))t=q})});return t?JSON.parse(JSON.stringify(t)):null};
loadState(initLimpo());S.env='cozinha';S.W=3600;S.H=2700;S.mods=[];draw();newTpl(pick(/^Caixa da geladeira duplex/));await W(200);draw();
var g=S.mods.filter(function(m){return m._gel})[0];o.caixa=!!g;if(!g)return JSON.stringify(o);
var s2=JSON.parse(JSON.stringify(snapState()));var gi=S.mods.indexOf(g);var f=s2.fr.filter(function(q){return q.id===s2.mods[gi]._gel})[0];o.x_certo=f.x;f.x+=120;var gx=f.x;TL=[];loadState(s2);await W(50);var f1=S.fr.filter(function(q){return q.id===S.mods[gi]._gel})[0].x;draw();var f2=S.fr.filter(function(q){return q.id===S.mods[gi]._gel})[0].x;
o.geladeira={gravado_x:gx,ao_abrir_x:f1,depois_do_draw_x:f2,avisos:TL.slice(0,2)};return JSON.stringify(o)})()
