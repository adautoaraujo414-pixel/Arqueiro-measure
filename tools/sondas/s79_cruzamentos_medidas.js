/* P01 · linha de base dos 7 cruzamentos de medidas (Code 2, 28/11). SÓ LEITURA: usa as funções de hoje (partsOf, cutLines, cutGroups,
   budget, vaoRanges, vIntH, __build/__boxes, UN, wvGo) e confere que nada foi escrito (snapState antes/depois).
   Rodar: node tools/sondas/s55_autonomia/rodar.cjs 1366 768 tools/sondas/s79_cruzamentos_medidas.js L <pasta do repo> */
(async function(){window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};var W=function(t){return new Promise(function(r){setTimeout(r,t)})};var e0=__errs.length;
var can=function(x){return JSON.stringify(x,function(k,v){return v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce(function(o,y){o[y]=v[y];return o},{}):v})};
var snap=function(){var o=JSON.parse(can(snapState()));delete o.m;delete o.mi;return can(o)};
var r1=function(v){return Math.round(v*10)/10};
var R={cenas:0,modulos:0,pecas:0,c1_2D3D:{ok:0,dif:0,ex:{}},c2_lista:{ok:0,dif:0,ex:[]},c3_orc:{ok:0,dif:0,ex:[]},c4_extInt:{ok:0,dif:0,ex:{}},c5_unidade:{ok:0,dif:0,ex:[]},c6_parede:{ok:0,dif:0,ex:[]},c7_semEscrita:{ok:0,dif:0,ex:[]}};
var conta=function(c,ok,chave,txt){if(ok){c.ok++;return}c.dif++;if(Array.isArray(c.ex)){if(c.ex.length<8)c.ex.push(txt)}else{c.ex[chave]=(c.ex[chave]||0)+1}};
var areaGrupos=function(){var G=cutGroups(),a=0;G.ord.forEach(function(k){var g=G.map[k];a+=(+g.L||0)*(+g.W||0)*(+g.qty||0)});return a};
var cruza=async function(nome){R.cenas++;var s0=snap();__build();var bx=__boxes();
 S.mods.forEach(function(m,mi){R.modulos++;var wing=m.wing||'';var P=[];try{P=partsOf(m)}catch(_){}
  /* 1 · 2D ↔ 3D: largura/altura da peça (partsOf) = caixa(s) 3D com o mesmo pk (eixo da parede: x no fundo, z nas laterais) */
  P.forEach(function(p){if(p.noDraw||!p.pk)return;R.pecas++;var B=bx.filter(function(b){return b.pk===p.pk&&String(b.nm).indexOf(mi+':')===0&&!b.pf});if(!B.length)return;
   var ax=wing?'z':'x',a0=Math.min.apply(null,B.map(function(b){return b[ax+'0']})),a1=Math.max.apply(null,B.map(function(b){return b[ax+'1']})),y0=Math.min.apply(null,B.map(function(b){return b.y0})),y1=Math.max.apply(null,B.map(function(b){return b.y1}));
   var okW=Math.abs((a1-a0)-p.w)<=0.15,okH=Math.abs((y1-y0)-p.h)<=0.15;conta(R.c1_2D3D,okW&&okH,p.name.replace(/ \d+$/,''),'')});
  /* 4 · externa ↔ interna: Σ vãos + divisórias + laterais = largura da caixa (módulo reto de 1 caixa) */
  try{if(!m.corner&&!m.wingL){var V=vaoRanges(m),e=+m.esp||15,nd=Array.isArray(m.div)?m.div.length:0,sw=V.reduce(function(a,v){return a+(v[1]-v[0])},0)+nd*e+2*e;conta(R.c4_extInt,Math.abs(sw-m.w)<=0.15,(m.n||'?').slice(0,30)+' Σ'+r1(sw)+'≠'+m.w,'')}}catch(_){}
 });
 /* 2 · peças ↔ lista: área de cutLines por módulo + trechos contínuos = área dos grupos da lista (cutGroups) */
 try{var aL=0;S.mods.forEach(function(m){cutLines(m).forEach(function(l){aL+=(+l.L||0)*(+l.W||0)*(+l.qty||0)})});var aG=areaGrupos();var extra=aG-aL;conta(R.c2_lista,Math.abs(extra)<1,'',nome+': grupos−linhas = '+r1(extra/1e6)+' m² (trechos contínuos/peças do ambiente)')}catch(err){conta(R.c2_lista,false,'',nome+' erro '+String(err).slice(0,60))}
 /* 3 · peças ↔ orçamento: área dos grupos da lista (sem fundo de gaveta/chapa das ripas) × aB+aC+aF do orçamento */
 try{var b=budget(),aO=(b.T.aB+b.T.aC+b.T.aF)*1e6,G3=cutGroups(),aG2=0,aRp=0,aEg=0;var rpN={};try{rpPieces().forEach(function(p){rpN[p.name]=1})}catch(_){}G3.ord.forEach(function(k){var g=G3.map[k],a=(+g.L||0)*(+g.W||0)*(+g.qty||0),nm=(g.names||[]).join('+');if(g.names.some(function(n){return rpN[n]}))aRp+=a;else{aG2+=a;if(/engrosso/.test(nm))aEg+=a}});
  /* ripas/chapa do ripado entram pelas chapas do plano (o orçamento não soma de novo): fora da conta */conta(R.c3_orc,Math.abs(aO-aG2)<1,'',nome+': orçamento '+r1(aO/1e6)+' × lista '+r1(aG2/1e6)+' m² · Δ '+r1((aO-aG2)/1e6)+' · tiras de engrosso na lista '+r1(aEg/1e6))}catch(err){conta(R.c3_orc,false,'',nome+' erro '+String(err).slice(0,60))}
 /* 5 · unidade: a tela em cm é o mesmo mm ÷ 10, sem mudar o dado */
 try{var u0=window.ARQ_UN||'mm',sA=snap();[1234.5,600,15,0.5].forEach(function(v){arqueUnidade('cm');var t=String(UN.len(v));arqueUnidade('mm');var n=+t.replace(/[^\d,.-]/g,'').replace(',','.');conta(R.c5_unidade,Math.abs(n-v/10)<0.051&&/cm/.test(t),'',v+' mm → "'+t+'"')});arqueUnidade(u0);conta(R.c5_unidade,snap()===sA,'',nome+': trocar mm/cm mudou o projeto')}catch(err){conta(R.c5_unidade,false,'','erro '+String(err).slice(0,60))}
 /* 6 · parede E/D: as peças e o corte de cada módulo da lateral são os mesmos vistos do fundo e da própria parede */
 for(const w of ['e','d']){var M=S.mods.filter(function(m){return m.wing===w});if(!M.length)continue;var antes=M.map(function(m){return can(cutLines(m).map(function(l){return [l.names,l.L,l.W,l.qty]}))});wvGo(w);await W(60);var depois=M.map(function(m){return can(cutLines(m).map(function(l){return [l.names,l.L,l.W,l.qty]}))});wvGo('f');await W(40);antes.forEach(function(a,i){conta(R.c6_parede,a===depois[i],'',nome+' parede '+w+' módulo '+(S.mods.indexOf(M[i])+1))})}
 /* 7 · sem escrita: ler tudo isso não muda o projeto */
 conta(R.c7_semEscrita,snap()===s0,'',nome)};
/* cenas: 6 demos + cozinha em L (lateral) + cada modelo do catálogo sozinho */
for(const fn of ['demoScene','demoSala','demoCloset','demoLed','demoCores','demoMat']){if(typeof window[fn]!=='function')continue;loadState(initLimpo());window[fn]();await W(400);draw();await cruza(fn)}
if(window.__mkCena){await __mkCena('L');await cruza('cozinha em L')}
var L=[];CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(t&&!t.act&&t.w&&t.h&&L.map(function(x){return x.n}).indexOf(t.n)<0)L.push(JSON.parse(JSON.stringify(t)))})});
for(var i=0;i<L.length;i++){loadState(initLimpo());S.env='cozinha';S.W=4000;S.H=2700;S.mods=[];draw();try{newTpl(L[i])}catch(_){continue}draw();await cruza('catálogo · '+L[i].n)}
['c1_2D3D','c4_extInt'].forEach(function(k){var e=R[k].ex,ks=Object.keys(e).sort(function(a,b){return e[b]-e[a]});R[k].ex=ks.slice(0,12).map(function(x){return x+' ×'+e[x]})});
R.erros_js=__errs.slice(e0).slice(0,5).map(function(e){return String(e.m||e.msg||e).slice(0,120)});return JSON.stringify(R,null,1)})()
