/* p03 · LOTE COM ALVO PARCIAL E ESPELHO (Chefe 02/12, fecha os "não verificados" da p02) · Claude 5
   Só lê (preços de teste no PR, devolvidos no fim; nada salvo). 4 projetos com 2 móveis (o alvo + um Rack de TV vizinho; demoCloset como vem).
   Confere com contas próprias: só o alvo × q (loteMult); X = itens do alvo (ferragens + fita, preços quebrados) × margem; Y = X × q;
   U1 = chapa por uso × margem; UQ = chapa por uso com o fator de área (alvo × q, resto × 1) × margem; valor = hoje + (Y − X) + (UQ − U1) + produção;
   soma das parcelas do PDF = valor; espelho (com LED) × q com alvo "projeto" e × 1 com alvo parcial; passadas lançadas à mão valem no lote quando a sequência fica pendente.
   Rodar: python3 tools/sondas/rodar.py tools/sondas/p03_lote_parcial_espelho.js
*/
(function(){var b=document.getElementById('stdbody');for(var q=b;q;q=q.parentElement){if(getComputedStyle(q).position==='fixed'){q.style.display='none';break}}})();
var R={},ERR=[],OK=0,e0=__errs.length;window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};
var r2=function(v){return Math.round((+v||0)*100)/100},eq=function(nome,a,b){if(a===b||(typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<0.005))OK++;else ERR.push(nome+': app '+JSON.stringify(a)+' × meu '+JSON.stringify(b))};
var PRODS=['Cômoda 4 gavetas','Rack 2 portas + 2 gavetas','Guarda-roupa de correr com torre por dentro','demoCloset'],TP={};
CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(t&&(PRODS.indexOf(t.n)>=0||t.n==='Rack de TV')&&!TP[t.n])TP[t.n]=t})});
var PR0=JSON.parse(JSON.stringify(PR));var HWP={dob:7.13,cor:23.47,coro:41.9,pux:11.09,concha:5.31,perfilG:37.77,perfil:29.3,facetado:33.1,toque:9.41,pesQ:4.27,pesR:6.83,pistao:12.11,fitaB:0.93,fitaC:1.27,fitaT:2.19,espPrata:412.37,espBronze:455.5,espFume:470.2,espLap:23.11,espBis:31.3,espMold:44.4,espJat:150.13,espLed:31.71,espFonte:89.9};
Object.keys(HWP).forEach(function(k){PR[k]=HWP[k]});PR.mult=1.87;
var monta=function(n){loadState(initLimpo());if(n==='demoCloset'){demoCloset()}else{S.env='cozinha';S.W=7000;S.H=2700;S.mods=[];draw();newTpl(JSON.parse(JSON.stringify(TP[n])));draw();newTpl(JSON.parse(JSON.stringify(TP['Rack de TV'])))}draw()};
var preca=function(pl){var p={chapa:{},rot:{},passada:1.37,fitaM:3.49,margem:1};(pl.groups||[]).forEach(function(g,i){var t=[Math.round(pl.SW+2*pl.ref),Math.round(pl.SH+2*pl.ref)];p.chapa[String(g.key)+'|'+t[0]+'x'+t[1]]=287.33+13.17*i});PR.prod=p;return p};
var hw=function(r){return (r.dob||0)*HWP.dob+(r.drw||0)*HWP.cor+(r.drwO||0)*HWP.coro+(r.pxE||0)*HWP.pux+(r.pxC||0)*HWP.concha+(r.pxG||0)*HWP.perfilG+(r.pxP||0)*HWP.perfil+(r.pxF||0)*HWP.facetado+(r.pxT||0)*HWP.toque+(r.pesQ||0)*HWP.pesQ+(r.pesR||0)*HWP.pesR+(r.pis||0)*HWP.pistao},ft=function(r){return ((r.tB||0)*HWP.fitaB+(r.tC||0)*HWP.fitaC+(r.tT||0)*HWP.fitaT)*fK()};
var info={};
PRODS.forEach(function(nome){monta(nome);var pl=sheetPlan(1);preca(pl);S.prodRef=3;delete S.prod;delete S.desc;
  var alvoM=S.mods[0],U=[alvoM.uid];info[nome]={mods:S.mods.length,alvo:alvoM.n||alvoM.nm||''};if(S.mods.length<2)ERR.push(nome+': só '+S.mods.length+' móvel, alvo parcial = tudo');
  /* área e chapa por uso de hoje, por categoria (contas próprias) */
  var A1={aB:0,aC:0,aF:0},AQ={aB:0,aC:0,aF:0};
  [2,10,40].forEach(function(q){var tag=nome+' alvo parcial ×'+q;S.prod=null;var bh=budget(),H=r2(window.vlFinBase(bh));
    var cu={b:0,c:0,f:0};pl.groups.forEach(function(g){var c=g.n*chUso(g)*(+g.price||0);if(g.t==='b')cu.b+=c;else if(g.t==='c')cu.c+=c;else cu.f+=c});
    var a1={aB:0,aC:0,aF:0},aq={aB:0,aC:0,aF:0},tg=0;S.mods.forEach(function(m){var r=mCost(m),w=m.uid===alvoM.uid?q:1;['aB','aC','aF'].forEach(function(k){a1[k]+=+r[k]||0;aq[k]+=(+r[k]||0)*w});if(m.uid===alvoM.uid)tg=ft(r)+hw(r)});
    var LP=window.lotePlan({alvo:'sel',q:q,uids:U,refilo:3}),v=LP.valor||{};if(!v.completo&&v.passadas&&v.passadas.n===null){S.prodPass={n:500};var vm=window.lotePlan({alvo:'sel',q:q,uids:U,refilo:3}).valor;eq(tag+' passadas pendentes: o número lançado à mão (500) + refilo vale no lote',vm&&vm.passadas&&vm.passadas.n,503);delete S.prodPass;ERR.push(tag+': (sequência pendente, conta parcial pulada)');return}if(!v.completo){ERR.push(tag+': prévia do lote incompleta '+JSON.stringify(v.pendentes||v.erro));return}
    var r=producao.aplicar({subst:false,margem:true,dem:LP.dem});if(!r.ok){ERR.push(tag+': aplicar falhou '+JSON.stringify(r.pendentes));return}
    var b=budget(),L=b.prodComp&&b.prodComp.lote;if(!L){ERR.push(tag+': sem prodComp.lote');return}
    eq(tag+' só o alvo ×q (loteMult)',S.mods.map(function(m){return window.loteMult(m)}).join(','),S.mods.map(function(m){return m.uid===alvoM.uid?q:1}).join(','));
    eq(tag+' X = itens do alvo × margem',L.X,r2(tg*1.87));eq(tag+' Y = X × q',L.Y,r2(r2(tg*1.87)*q));
    var fa=function(k){return a1[k]>0?aq[k]/a1[k]:1},uq=r2(r2(cu.b*fa('aB')+cu.c*fa('aC')+cu.f*fa('aF'))*1.87),u1=r2(r2(cu.b+cu.c+cu.f)*1.87);
    eq(tag+' U1 = chapa por uso ×1 × margem',L.U1,u1);eq(tag+' UQ = chapa por uso com fator de área × margem',L.UQ,uq);
    var Pp=r2([r2(v.chapas.reduce(function(x,c){return x+(+c.sub||0)},0)),r2(v.passadas.sub),r2(v.fita.sub)].reduce(function(x,y){return x+r2(y*1.87)},0));
    eq(tag+' valor = hoje + (Y−X) + (UQ−U1) + produção',r2(window.vlFinBase(b)),r2(H+r2(L.Y-L.X)+r2(uq-u1)+Pp));
    var qd=quoteData(),sm=r2(qd.items.reduce(function(x,i){return x+(+i.value||0)*(+i.qty||1)},0));eq(tag+' soma das parcelas do PDF = valor',sm,r2(window.vlFinBase(b)));
    /* o plano do lote: peças do alvo × q + as dos outros × 1? (só informa) */
    if(q===2)info[nome]['pecasLote×2']=LP.pecas+' de demanda '+LP.demanda;
    delete S.prod});
  /* espelho: ×q com alvo projeto, ×1 com alvo parcial */
  S.fr=(S.fr||[]).concat([{t:'espelho',id:'espT',w:800,h:600,x:300,y:1200,wall:0,acab:'prata',borda:'lapidado',mold:0,led:{fr:1,tr:0}}]);draw();S.prod=null;var e1=window.espVidros(),l1=window.espLedQ(),b1=budget(),c1=(b1.esp&&b1.esp.c)||0;
  info[nome].espelho1=r2(c1);if(!(c1>0))ERR.push(nome+': espelho de teste sem custo ('+JSON.stringify(e1).slice(0,200)+')');
  [['projeto',[]],['sel',U]].forEach(function(al){var q=10,tag=nome+' espelho alvo '+al[0]+' ×'+q,LP=window.lotePlan({alvo:al[0],q:q,uids:al[1],refilo:3});var r=producao.aplicar({subst:false,margem:true,dem:LP.dem});if(!r.ok){ERR.push(tag+': aplicar falhou '+JSON.stringify(r.pendentes));return}
    var b=budget();eq(tag+' custo do espelho',r2((b.esp&&b.esp.c)||0),r2(c1*(al[0]==='projeto'?q:1)));delete S.prod});
});
Object.keys(PR0).forEach(function(k){PR[k]=PR0[k]});Object.keys(HWP).forEach(function(k){if(!(k in PR0))delete PR[k]});
R.info=JSON.stringify(info);R.conferidas=OK;R.diferencas=ERR.length;R.lista=ERR.join(' || ');R.errs=__errs.length-e0;R.errsTxt=__errs.slice(e0).join(' | ').slice(0,500);return JSON.stringify(R)
