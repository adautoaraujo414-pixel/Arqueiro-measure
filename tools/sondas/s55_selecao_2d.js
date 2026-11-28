/* s55 · PRECISÃO DA SELEÇÃO NO 2D (Chefe 28/11, pedido do Adauto: "seleção 2D e 3D com máxima precisão em qualquer zoom e ângulo") · Claude 4
   Só mede: não muda o código do app nem o projeto.
   Cenários: catálogo inteiro (cada modelo sozinho) e os projetos do s54 (fila encostada + aéreos, aéreo sobre balcão, nichos, canto L, canto cego).
   Zoom do 2D: 1×, 2,5× e 6× (o máximo do app), sempre com a peça no meio da vista (o mesmo viewBox que o ＋ e o arrasto usam).
   Estado: nenhum módulo escolhido, e o módulo da própria peça escolhido (aí aparecem as alças por cima).
   VERDADE: no ponto da tela, o elemento de cima (elementFromPoint) é o retângulo da peça (data-p) dentro do #mod dela.
     Peça visível = tem ponto em que ela é a de cima. Ponto testado = o ponto visível mais perto do centro dos pontos visíveis
     dela, e mais até 6 pontos visíveis espalhados.
   TOQUE (o mesmo caminho dos 2 toques do pointerup do #svg): elementFromPoint → #mod (ou o módulo embaixo do puxador/eletro/alça)
     → window.pcEdAlvo(m, alvo, ponto, retângulo do módulo). Peça da estrutura (as do MAP: laterais, tamponamentos, engrosso cava,
     divisórias, prateleiras, rodapé, travessas, bases, fundo) tem que abrir ELA. Porta, gaveta e frente abrem o menu do vão
     (regra do app), e aí o vão tem que ser o do módulo certo.
   Métricas: % acerto por peça (ponto do centro) e por ponto · vizinho (outro módulo) · nada · por zoom · por estado · peças pequenas
     (< 300 px² visíveis) · peças finas (< 12 px num lado) · exemplos.
   Uso: python3 tools/sondas/rodar.py tools/sondas/s55_selecao_2d.js --porta P --url ... [--semente com window.__S55={so:'cat'|'proj',lim:N}] */
window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};window.ambMsg=function(){};
var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var ARG=window.__S55||{};
var T=function(n){var it=null;CATS.forEach(function(c){(c.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(!it&&t&&t.n===n&&!t.act)it=t})});if(!it)TPL.forEach(function(t){if(!it&&t&&t.n===n)it=t});return it?JSON.parse(JSON.stringify(it)):null};
/* a mesma lista do app (MAP do TOQUE-PECA): o que os 2 toques abrem como peça */
var EST=[/^(Lateral|Engrosso lateral) (esquerda|direita)/,/^Tamponamento (esquerdo|direito)/,/^Tamponamento (inferior|de baixo)/,/^Tamponamento superior/,/^Engrosso cava/,/^(Lateral do meio|Divis[óo]ria(?! do pedestal))/,/^Prateleira/,/^Rodapé/,/^(Travessa|Travessão)/,/^Base (inferior|superior)/,/^Fundo/];
var est=function(n){return EST.some(function(r){return r.test(n)})};
/* qual editor os 2 toques abrem: a entrada do MAP (aba + seção) e, na lateral e no tamponamento, o lado · 'Divisória' (alça) e 'Divisória 1' abrem o mesmo editor */
var ED=function(n){for(var i=0;i<EST.length;i++){var x=EST[i].exec(n||'');if(x)return i+(i===0?':'+x[2]:i===1?':'+x[1]:'')}return null};
/* controle de toque por cima da peça (cota digitável, alça de medida, puxador, alça do eletro/prateleira): o toque é do controle, o ponto não conta como da peça */
var CTRL=function(e){return !!(e&&e.closest&&e.closest('[data-q],[data-h],[data-pxg],[data-aph],[data-ish],[data-ap],button'))};/* botão do app por cima do desenho (🔓 🗑 🧮 no celular) também é controle */
var REG={tot:0,ok:0,viz:0,nada:0,outra:0,vao:0,pts:0,ptsOk:0,pq:0,pqOk:0,fina:0,finaOk:0,porZ:{},porE:{},porC:{},semPonto:0,frente:{tot:0,ok:0,viz:0},falhas:[],mudou:0};
var add=function(o,k,ok){o[k]=o[k]||{t:0,ok:0};o[k].t++;if(ok)o[k].ok++};
var sig=function(){return JSON.stringify(S.mods.map(function(m){return [m.x,m.w,m.h,m.d,m.b,m.wing||0,!!m.tl,!!m.tr,m.sup?1:0,!!m.lock]}))};
function toque(x,y){/* espelho do pointerup do #svg (2 toques) até a decisão: peça (pcEdAlvo) ou vão */
 var tg=document.elementFromPoint(x,y),g=tg&&tg.closest&&tg.closest('#mod'),cima=false;
 if(!g&&tg&&tg.closest&&tg.closest('[data-ish],[data-ap],[data-aph]')){var st=document.elementsFromPoint(x,y);for(var i=0;i<st.length&&!g;i++){var gg=st[i].closest&&st[i].closest('#mod');if(gg){g=gg;cima=true}}}
 if(!g&&tg&&tg.dataset&&tg.dataset.h!==undefined){var vz=null;try{vz=document.elementsFromPoint(x,y).map(function(e){return e.closest&&e.closest('#mod')}).filter(function(q){return q&&S.mods[+q.dataset.mi]&&S.mods[+q.dataset.mi]!==S.m})[0]}catch(_){}var tq=document.elementsFromPoint(x,y).filter(function(e){return e.closest&&e.closest('[data-q]')})[0];if(vz&&!tq)return {k:'escolhe',mi:+vz.dataset.mi}}
 if(!g&&tg&&tg.dataset&&tg.dataset.d!==undefined&&tg.dataset.dm!==undefined)return {k:'peca',mi:+tg.dataset.dm,name:'Divisória'};
 if(!g)return {k:'nada',el:tg?(tg.tagName+(tg.id?'#'+tg.id:'')+Object.keys(tg.dataset||{}).map(function(k){return '[data-'+k+']'}).join('')):'∅'};
 var mi=+g.dataset.mi,m=S.mods[mi],rc=g.querySelector('rect[data-mi]');if(!m||!rc)return {k:'nada',el:'#mod sem retângulo'};
 var pe=null;if(!cima)try{pe=window.pcEdAlvo(m,tg,{clientX:x,clientY:y},rc)}catch(e){return {k:'erro',e:String(e)}}
 return pe?{k:'peca',mi:mi,name:pe.name,pk:pe.pk}:{k:'vao',mi:mi}}
function centra(r,z){/* põe o centro do retângulo (em px de tela) no meio da vista, no zoom z */var sv=document.getElementById('svg'),M=sv.getScreenCTM();if(!M)return;var p=sv.createSVGPoint();p.x=r.left+r.width/2;p.y=r.top+r.height/2;var u=p.matrixTransform(M.inverse());VB.w=900/z;VB.h=560/z;VB.x=u.x-VB.w/2;VB.y=u.y-VB.h/2;setVB()}
async function medir(cen){var base=sig(),Z=ARG.zs||[1,2.5,6],E=['sem','sel'];
 var mods=S.mods.map(function(m,mi){return mi});
 for(var ei=0;ei<E.length;ei++)for(var zi=0;zi<Z.length;zi++){
  for(var k=0;k<mods.length;k++){var mi=mods[k],m=S.mods[mi];if(!m)continue;
   S.m=E[ei]==='sel'?m:null;VB.x=0;VB.y=0;VB.w=900;VB.h=560;setVB();draw();await W(0);
   var P=partsOf(m),els=[].slice.call(document.querySelectorAll('#svg #mod[data-mi="'+mi+'"] [data-p]'));
   for(var j=0;j<els.length;j++){var p=P[+els[j].dataset.p];if(!p)continue;
    VB.x=0;VB.y=0;VB.w=900;VB.h=560;setVB();var el=document.querySelectorAll('#svg #mod[data-mi="'+mi+'"] [data-p]')[j];if(!el)continue;var r0=el.getBoundingClientRect();if(!(r0.width>0||r0.height>0))continue;
    centra(r0,Z[zi]);document.getElementById('svg').scrollIntoView({block:'center'});el=document.querySelectorAll('#svg #mod[data-mi="'+mi+'"] [data-p]')[j];var r=el.getBoundingClientRect(),vw=innerWidth,vh=innerHeight;
    var x0=Math.max(0,r.left),x1=Math.min(vw-1,r.right),y0=Math.max(0,r.top),y1=Math.min(vh-1,r.bottom);if(!(x1>x0&&y1>y0))continue;
    var sx=Math.max(.5,(x1-x0)/40),sy=Math.max(.5,(y1-y0)/40),pts=[];for(var yy=y0+sy/2;yy<y1;yy+=sy)for(var xx=x0+sx/2;xx<x1;xx+=sx){/* a peça que a pessoa VÊ no ponto: a primeira peça (data-p de módulo) da pilha; texto, cota, alça ou puxador por cima não tiram a peça da verdade (contam como "tapado" e o toque tem que achar a peça mesmo assim) */var pl=document.elementsFromPoint(xx,yy),pv=null;for(var pi=0;pi<pl.length;pi++){var e_=pl[pi];if(e_.dataset&&e_.dataset.p!==undefined&&e_.closest&&e_.closest('#svg #mod')){pv=e_;break}if(e_.id==='svg')break}if(pv===el&&!CTRL(pl[0]))pts.push([xx,yy,pl[0]!==el?(pl[0].tagName+Object.keys(pl[0].dataset||{}).map(function(k){return '[data-'+k+']'}).join('')):''])}
    if(!pts.length){REG.semPonto++;continue}
    var area=pts.length*sx*sy,fina=Math.min(r.width,r.height)<12,cx=0,cy=0;pts.forEach(function(q){cx+=q[0];cy+=q[1]});cx/=pts.length;cy/=pts.length;var bp=pts[0],bd=1e18;pts.forEach(function(q){var d=(q[0]-cx)*(q[0]-cx)+(q[1]-cy)*(q[1]-cy);if(d<bd){bd=d;bp=q}});
    var limpos=pts.filter(function(q){return !q[2]});if(limpos.length){var bd2=1e18;limpos.forEach(function(q){var d=(q[0]-cx)*(q[0]-cx)+(q[1]-cy)*(q[1]-cy);if(d<bd2){bd2=d;bp=q}})}/* o ponto do centro: de preferência um ponto sem nada por cima (onde a pessoa vê a peça limpa) */var amost=[bp];for(var s=1;s<=6&&pts.length>1;s++)amost.push(pts[Math.floor(s*pts.length/7)]);
    var ehEst=est(p.name),rot=cen+' · z'+Z[zi]+' · '+E[ei]+' · mód '+mi+' · '+p.name+(p.pk?' ('+p.pk+')':'')+' · '+Math.round(r.width)+'×'+Math.round(r.height)+' px';
    amost.forEach(function(q,qi){var t=toque(q[0],q[1]),ok;
     if(ehEst)ok=t.k==='peca'&&t.mi===mi&&((p.pk&&t.pk===p.pk)||t.name===p.name||ED(t.name)===ED(p.name));else ok=(t.k==='vao'||t.k==='peca')&&t.mi===mi;/* frente/porta/gaveta: menu do vão do módulo certo (ou a peça de estrutura que ela cobre, pela faixa da borda) */
     REG.pts++;if(ok)REG.ptsOk++;if(q[2]){REG.tap=REG.tap||{t:0,ok:0,por:{}};REG.tap.t++;if(ok)REG.tap.ok++;else REG.tap.por[q[2]]=(REG.tap.por[q[2]]||0)+1}
     if(qi===0){if(ehEst){REG.tot++;if(ok)REG.ok++;else{if(t.mi!==undefined&&t.mi!==mi)REG.viz++;else if(t.k==='nada')REG.nada++;else if(t.k==='vao')REG.vao++;else REG.outra++}
       add(REG.porZ,'z'+Z[zi],ok);add(REG.porE,E[ei],ok);add(REG.porC,cen.split(' · ')[0].slice(0,3),ok);if(area<300){REG.pq++;if(ok)REG.pqOk++}if(fina){REG.fina++;if(ok)REG.finaOk++}}
      else{REG.frente.tot++;if(ok)REG.frente.ok++;else if(t.mi!==undefined&&t.mi!==mi)REG.frente.viz++}}
     if(!ok&&REG.falhas.length<(ARG.nf||300))REG.falhas.push(rot+' · ponto '+(qi?'extra '+qi:'do centro')+' ('+Math.round(q[0])+','+Math.round(q[1])+')'+(q[2]?' tapado por '+q[2]:'')+' → '+(t.k==='peca'?'peça '+t.mi+':'+t.name+(t.pk?' ('+t.pk+')':''):t.k==='vao'?'menu do vão do mód '+t.mi:t.k==='escolhe'?'escolhe o mód '+t.mi:t.k==='nada'?'nada ('+t.el+')':'erro '+t.e))})}}}
 VB.x=0;VB.y=0;VB.w=900;VB.h=560;setVB();S.m=null;draw();if(sig()!==base)REG.mudou++}
async function cenario(cen,monta){loadState(initLimpo());monta();S.m=null;draw();await W(30);await medir(cen)}
var t0=Date.now();
if(ARG.so!=='proj'){var its=[];CATS.forEach(function(c){(c.it||[]).forEach(function(q){var it=typeof q==='number'?TPL[q]:q;if(it&&!it.act&&it.w&&it.h)its.push(it)})});if(ARG.lim)its=its.slice(0,ARG.lim);
 for(var i=0;i<its.length;i++){var it=its[i];await cenario('CAT '+it.n,function(){S.env='livre';S.room='livre';S.W=8000;S.H=3200;draw();newTpl(JSON.parse(JSON.stringify(it)))})}}
if(ARG.so!=='cat'){var put=function(n,x,wing){var t=T(n);if(!t)return null;newTpl(t);var m=S.mods[S.mods.length-1];if(x!==undefined)m.x=x;if(wing){m.wing=wing}draw();return m};
 var coz=function(){S.env='cozinha';S.room='cozinha';S.W=4000;S.H=2700;draw()};
 await cenario('P1 fila encostada + aéreos',function(){coz();var x=0;['Balcão 2 portas','Gaveteiro 4 gavetas','Balcão 2 portas'].forEach(function(n){var m=put(n,x);if(m)x+=m.w});x=0;['Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas'].forEach(function(n){var m=put(n,x);if(m)x+=m.w})});
 await cenario('P2 aéreo sobre balcão',function(){coz();put('Balcão 2 portas',1000);put('Aéreo 2 portas',1000)});
 await cenario('P3 nichos',function(){coz();var nn=[];CATS.forEach(function(c){(c.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(t&&!t.act&&/nicho/i.test(t.n)&&nn.length<4)nn.push(t.n)})});var x=0;nn.forEach(function(n){var m=put(n,x);if(m)x+=m.w+20})});
 await cenario('P4 canto L + parede lateral',function(){coz();var m=put('Canto em L (base)',0);if(m){m.corner='e'}addWing('e');addWing('e');put('Balcão 2 portas',(m?m.w:900))});
 await cenario('P5 canto cego + parede lateral',function(){coz();put('Balcão canto cego · cego na esquerda (porta na direita)',0);addWing('e');put('Balcão 2 portas',1000)})}
var pc=function(o){return o.t?(Math.round(o.ok/o.t*1000)/10)+'% ('+o.ok+'/'+o.t+')':'—'},mp=function(o){var r={};Object.keys(o).forEach(function(k){r[k]=pc(o[k])});return r};
return JSON.stringify({tela:innerWidth+'×'+innerHeight,s:Math.round((Date.now()-t0)/1000),
 '1_estrutura_ponto_do_centro':pc({t:REG.tot,ok:REG.ok}),'1b_todos_os_pontos':pc({t:REG.pts,ok:REG.ptsOk}),'1c_pontos_tapados_por_texto_cota_alca':REG.tap?pc(REG.tap)+' · falhas por '+JSON.stringify(REG.tap.por):'—','2_vizinho':REG.viz,'2b_nada':REG.nada,'2c_abriu_o_vao':REG.vao,'2d_outra_peca':REG.outra,
 '3_por_zoom':mp(REG.porZ),'3b_por_estado':mp(REG.porE),'4_pequenas_<300px2':pc({t:REG.pq,ok:REG.pqOk}),'4b_finas_<12px':pc({t:REG.fina,ok:REG.finaOk}),
 '5_frentes_menu_do_vao':pc({t:REG.frente.tot,ok:REG.frente.ok})+' · vizinho '+REG.frente.viz,porCenario:mp(REG.porC),pecaSemPontoVisivel:REG.semPonto,toqueMudouProjeto:REG.mudou,falhas:REG.falhas});
