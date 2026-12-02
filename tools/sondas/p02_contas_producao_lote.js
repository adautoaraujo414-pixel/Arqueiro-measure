/* p02 · CONFERÊNCIA CRUZADA DAS CONTAS DE PRODUÇÃO E LOTE (Chefe 01/12, independente da do Code 1) · Claude 5
   Só lê (monta cenas em memória; põe preços de teste no PR e devolve os originais no fim; não salva).
   4 projetos: Cômoda 4 gavetas · Rack 2 portas + 2 gavetas · Guarda-roupa de correr com torre por dentro · demoCloset.
   Preços quebrados: chapa 287,33 + 13,17 por tipo · passada 1,37 · fita 3,49/m · margem 1,87 · refilo 3 · desconto 7,5%.
   Refaz com contas próprias: produção ×1 (com e sem a caixa da sobra), aplicar substituir/somar × com/sem margem (valor, desconto, soma do PDF,
   custos fixos ×1, aplicar 2× sem duplicar), lote ×1/×10/×40/×200 (chapas, passadas, fita, total, custo médio, caixa da sobra, X × q = Y, D, UQ, valor somando).
   Rodar: python3 tools/sondas/rodar.py tools/sondas/p02_contas_producao_lote.js   (servidor e Chromium como no topo do rodar.py)
*/
(function(){var b=document.getElementById('stdbody');for(var q=b;q;q=q.parentElement){if(getComputedStyle(q).position==='fixed'){q.style.display='none';break}}})();
var R={},ERR=[],OK=0,e0=__errs.length;window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};
var r2=function(v){return Math.round((+v||0)*100)/100},eq=function(nome,a,b){if(a===b||(typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<0.005))OK++;else ERR.push(nome+': app '+JSON.stringify(a)+' × meu '+JSON.stringify(b))};
var PRODS=['Cômoda 4 gavetas','Rack 2 portas + 2 gavetas','Guarda-roupa de correr com torre por dentro','demoCloset'],TP={};
CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(t&&PRODS.indexOf(t.n)>=0&&!TP[t.n])TP[t.n]=t})});
var monta=function(n){loadState(initLimpo());if(n==='demoCloset'){demoCloset()}else{S.env='cozinha';S.W=4000;S.H=2700;S.mods=[];draw();newTpl(JSON.parse(JSON.stringify(TP[n])))}draw()};
var mult0=PR.mult,prod0=PR.prod;PR.mult=1.87;
var preca=function(pl){var p={chapa:{},rot:{},passada:1.37,fitaM:3.49,margem:0};(pl.groups||[]).forEach(function(g,i){var t=[Math.round(pl.SW+2*pl.ref),Math.round(pl.SH+2*pl.ref)];p.chapa[String(g.key)+'|'+t[0]+'x'+t[1]]=287.33+13.17*i});PR.prod=p;return p};
var preco=function(p,g,pl){var t=[Math.round(pl.SW+2*pl.ref),Math.round(pl.SH+2*pl.ref)];return p.chapa[String(g.key)+'|'+t[0]+'x'+t[1]]};
var fita1=function(){var t=0;S.mods.forEach(function(m){var c=mCost(m);t+=(+c.tB||0)+(+c.tC||0)+(+c.tT||0)});return t};
var info={};
PRODS.forEach(function(nome){monta(nome);var pl=sheetPlan(1),p=preca(pl);S.prodRef=3;S.desc=7.5;delete S.prod;delete S.prodPass;
  info[nome]={mods:S.mods.length,chapas:pl.groups.reduce(function(a,g){return a+(+g.n||0)},0),metodo:PR.cutMethod||PR.metodo||''};
  /* A · produção ×1, com e sem a caixa da sobra */
  [false,true].forEach(function(semSob){S.prodSemSobra=semSob?1:undefined;if(!semSob)delete S.prodSemSobra;var c=producao.calc(),ps=producao.passadas(pl),tag=nome+' ×1'+(semSob?' sem sobra':'');
    var mc=[];pl.groups.forEach(function(g){if(+g.n>0){var u=preco(p,g,pl);mc.push(r2(r2(u)*g.n))}});eq(tag+' nº de linhas de chapa',c.chapas.length,mc.length);c.chapas.forEach(function(x,i){eq(tag+' chapa '+i+' subtotal',x.sub,mc[i])});
    var nP=ps.origem==='seq'?ps.cortes-(semSob?ps.cortesSobra:0)+3:null;eq(tag+' passadas',c.passadas.n,nP);eq(tag+' passadas R$',c.passadas.sub,nP===null?null:r2(nP*1.37));
    var fm=r2(fita1());eq(tag+' fita m',c.fita.m,fm);eq(tag+' fita R$',c.fita.sub,r2(fm*3.49));
    eq(tag+' total',c.total,r2(mc.reduce(function(a,v){return a+v},0)+(nP===null?0:r2(nP*1.37))+r2(fm*3.49)))});
  delete S.prodSemSobra;
  /* B · aplicar: substituir/somar × com/sem margem; desconto; quoteData; sem duplicar */
  var bh=budget(),H=r2(window.vlFinBase(bh)),cC=r2(bh.cB+bh.cC+bh.cF),ext0=JSON.stringify(bh.ext||null);
  [[0,0],[0,1],[1,0],[1,1]].forEach(function(o){var tag=nome+' ×1 '+(o[0]?'substituir':'somar')+(o[1]?' c/ margem':' s/ margem');var r=producao.aplicar({subst:!!o[0],margem:!!o[1]});if(!r.ok){ERR.push(tag+': não aplicou '+JSON.stringify(r.pendentes));return}
    var a=S.prod.ap,ls=[];(a.chapas||[]).length&&ls.push(r2(a.chapas.reduce(function(x,c){return x+(+c.sub||0)},0)));if(a.passadas.n>0)ls.push(r2(a.passadas.sub));if(a.fita.m>0)ls.push(r2(a.fita.sub));
    var Pp=r2(ls.reduce(function(x,v){return x+(o[1]?r2(v*1.87):v)},0)),esp=o[0]?r2(H-r2(cC*1.87)+Pp):r2(H+Pp),b=budget();eq(tag+' valor (antes do desconto)',r2(window.vlFinBase(b)),esp);
    eq(tag+' desconto 7,5%',r2(vlFin(b)),r2(r2(esp)-r2(r2(esp)*7.5/100)));eq(tag+' custos fixos ×1',JSON.stringify(((b.ext||{}).L||[]).filter(function(x){return !x.prod})),JSON.stringify(((JSON.parse(ext0)||{}).L||[]).filter(function(x){return !x.prod})));
    var q=quoteData(),np=q.items.filter(function(i){return i.prod}).length,sm=r2(q.items.reduce(function(x,i){return x+(+i.value||0)*(+i.qty||1)},0));eq(tag+' linhas de produção no PDF',np,ls.length);eq(tag+' soma dos itens do PDF = valor',sm,esp);
    producao.aplicar({subst:!!o[0],margem:!!o[1]});eq(tag+' aplicar 2× não duplica',quoteData().items.filter(function(i){return i.prod}).length,ls.length);
    (q.items||[]).forEach(function(i){var m=/([\d.,]+) × R\$ ?([\d.,]+)/.exec(i.desc||'');if(m&&/passadas|m ×/.test(i.desc)){}});
    delete S.prod});
  /* C · lote ×1/×10/×40/×200 (projeto inteiro) */
  var f1=fita1(),c1=producao.calc();
  [1,10,40,200].forEach(function(q){var tag=nome+' lote ×'+q,LP=window.lotePlan({alvo:'projeto',q:q,uids:[],refilo:3}),v=LP.valor||{},pl2=LP.plan,ps=producao.passadas(pl2,{refilo:3});
    if(!v.chapas){ERR.push(tag+': sem valor '+JSON.stringify(v).slice(0,200));return}
    var mc=0;pl2.groups.forEach(function(g){if(+g.n>0)mc+=r2(r2(preco(p,g,pl2))*g.n)});mc=r2(mc);eq(tag+' chapas R$',r2(v.chapas.reduce(function(x,c){return x+(+c.sub||0)},0)),mc);
    if(q===1)eq(tag+' chapas = produção ×1',JSON.stringify(v.chapas.map(function(c){return [c.chave,c.qtd]})),JSON.stringify(c1.chapas.map(function(c){return [c.chave,c.qtd]})));
    var nP=ps.origem==='seq'?ps.cortes+3:null;eq(tag+' passadas',v.passadas.n,nP);if(nP===null)ERR.push(tag+': passadas pendentes ('+ps.chapasPendentes+' chapas sem corte de ponta a ponta) → total incompleto');
    var fm=r2(f1*q);eq(tag+' fita m',v.fita.m,fm);eq(tag+' fita R$',v.fita.sub,r2(fm*3.49));
    if(v.completo){var tt=r2(mc+r2(nP*1.37)+r2(fm*3.49));eq(tag+' total',v.total,tt);eq(tag+' custo médio por conjunto',v.medio,r2(tt/q))}
    /* a caixa da sobra no lote */
    S.prodSemSobra=1;var v2=window.lotePlan({alvo:'projeto',q:q,uids:[],refilo:3}).valor;delete S.prodSemSobra;if(ps.origem==='seq'&&ps.cortesSobra>0)eq(tag+' caixa "sobra" desmarcada muda as passadas',v2&&v2.passadas&&v2.passadas.n,ps.cortes-ps.cortesSobra+3);
    /* aplicar o lote (somando, com margem) e conferir X × q = Y */
    if(v.completo&&q>1){var r=producao.aplicar({subst:false,margem:true,dem:LP.dem});if(r.ok){var b=budget(),L=b.prodComp&&b.prodComp.lote;if(L){eq(tag+' Y = X × q',L.Y,r2(L.X*q));eq(tag+' D = Y − X',L.D,r2(L.Y-L.X));eq(tag+' UQ = U1 × q',L.UQ,r2(L.U1*q));
       var ls=[r2(v.chapas.reduce(function(x,c){return x+(+c.sub||0)},0)),r2(v.passadas.sub),r2(v.fita.sub)],Pp=r2(ls.reduce(function(x,y){return x+r2(y*1.87)},0));eq(tag+' valor somando',r2(window.vlFinBase(b)),r2(H+L.D+L.UD+Pp));eq(tag+' custos fixos ×1',JSON.stringify(((b.ext||{}).L||[]).filter(function(x){return !x.prod})),JSON.stringify(((JSON.parse(ext0)||{}).L||[]).filter(function(x){return !x.prod})))}else ERR.push(tag+': sem prodComp.lote');}else ERR.push(tag+': aplicar lote falhou '+JSON.stringify(r.pendentes));delete S.prod}
  })});
monta('Cômoda 4 gavetas');preca(sheetPlan(1));var LPx=window.lotePlan({alvo:'projeto',q:10,uids:[],refilo:3});producao.abrir(LPx.dem);var d=document.getElementById('prodm');R.previaLoteTemCaixaSobra=!!(d&&d.querySelector('[data-prodsob]'));R.previaLoteTexto=d?d.innerText.replace(/\s+/g,' ').slice(0,700):'';try{d.hidden=true}catch(_){}
producao.abrir();d=document.getElementById('prodm');R.previaProdTemCaixaSobra=!!(d&&d.querySelector('[data-prodsob]'));try{d.hidden=true}catch(_){}
PR.mult=mult0;PR.prod=prod0;
R.info=JSON.stringify(info);R.conferidas=OK;R.diferencas=ERR.length;R.lista=ERR.join(' || ');R.errs=__errs.length-e0;R.errsTxt=__errs.slice(e0).join(' | ').slice(0,500);return JSON.stringify(R)
