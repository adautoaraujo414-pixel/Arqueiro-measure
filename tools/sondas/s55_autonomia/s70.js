(async function(){var W=function(t){return new Promise(function(r){setTimeout(r,t)})};window.MINI3OFF=1;PR.setupDone=1;var TL=[];window.toast=function(t){TL.push(String(t))};var o={},e0=__errs.length;
var T=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(!r&&t&&!t.act&&t.n===n)r=t})});return JSON.parse(JSON.stringify(r))};
var cut=function(){var r=[];var G=cutGroups();G.ord.forEach(function(k){var g=G.map[k];var nm=(g.names||[]).join('+');if(/^(Base inferior|Rodapé \(pedestal\)|Rodapé traseiro)/.test(nm))r.push(nm.replace('Rodapé (pedestal) contínuo · frente','CONT').replace('Rodapé (pedestal)','frente').replace('Rodapé traseiro (pedestal)','trás').replace('Base inferior','base')+' '+g.L+'×'+g.qty)});return r.sort().join(' | ')};
var cena=async function(ws,mut,nome){loadState(initLimpo());S.env='cozinha';S.room='cozinha';S.W=6000;S.H=2700;S.RD=4000;S.mods=[];draw();ws.forEach(function(w){var t=T(nome||'Balcão 1 porta');t.w=w;newTpl(t)});var x=100;S.mods.forEach(function(m,i){m.x=x;x+=m.w;m.tl=m.tr=false;m.tlM=m.trM=1});if(mut)mut(S.mods);draw();await W(150);return cut()};
o.cor=await cena([600,600,600],function(M){M[1].cor='#333333';M[1].corId='x'});
o.recuo=await cena([600,600,600],function(M){M[1].rodRecF=80});
o.profundidade=await cena([600,600,600],function(M){M[1].d=500});
o.embutido_na_junta=await cena([600,600,600],function(M){M[0].rodEmb='d'});
/* orçamento: área e chapas iguais contínuo × individual (sem duplicar) */
await cena([600,600,600]);var b1=budget(),a1=Math.round(b1.T.aB*1e6),n1=b1.nB;S.mods.forEach(function(m){m.rodSep=1});rfLimpa();draw();var b2=budget(),a2=Math.round(b2.T.aB*1e6),n2=b2.nB;o.orcamento='área base contínuo '+a1+' · individual '+a2+' · chapas '+n1+'/'+n2;
/* modelos de base (armário alto) */
for(const bm of [1,2,3]){o['baseMod'+bm]=await cena([600,600,600],function(M){M.forEach(function(m){m.baseMod=bm;if(bm===1){m.latPiso=true;m.latFora=true}})},'Balcão 1 porta')}
/* cópia leva rodCont, não leva une */
await cena([600,600]);var a=S.mods[0];a.une='u9';S.mods[1].une='u9';var c=(window.modCopy||modCopy)(a);await W(100);c=S.mods[S.mods.length-1];o.copia='rodCont '+c.rodCont+' · une '+(c.une||'nenhuma');
/* botões do painel: separar da direita, desfazer, separar módulo, juntar */
await cena([600,600,600]);var cl=async function(mi,a_){await W(900);S.m=S.mods[mi];S.tab=0;draw();panel();await W(80);var b=document.querySelector('#bd [data-rfc="'+a_+'"]');if(!b)return 'sem botão '+a_;b.click();await W(100);return cut()};
o.ui_sepD=await cl(0,'sepD');await W(900);document.getElementById('und').click();await W(300);o.ui_desfaz=cut();o.ui_sep=await cl(1,'sep');o.ui_jun=await cl(1,'jun');
o.ui_txt=(function(){S.m=S.mods[1];panel();var t=[].slice.call(document.querySelectorAll('#bd .note')).map(function(n){return n.textContent}).filter(function(x){return /Contínuo|Separado/.test(x)})[0];return t||'sem nota'})();
o.erros=__errs.slice(e0).map(function(e){return String(e.m||e.msg||e).slice(0,140)});return JSON.stringify(o,null,1)})()
