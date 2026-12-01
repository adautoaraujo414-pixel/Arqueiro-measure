/* p01 · CONFERÊNCIA DAS PASSADAS DE SERRA (A3 / PASSADAS-KERF-SOBRA · Chefe 01/12) · Claude 5
   Só lê: monta cada cena em memória, chama sheetPlan() e passadasChapa(), não salva nada.
   Compara o nº de passadas de cada chapa (demos + catálogo) com 2 conferências INDEPENDENTES da passadasChapa:
     1) exato: busca exaustiva (cortes pelas folgas da projeção das peças em cada eixo; memória por conjunto de peças + retângulo), limite de 400 mil nós por chapa;
     2) bnb: branch and bound com a mesma regra de corte, só responde "existe sequência com MENOS passadas?" (limite de 20 milhões de nós).
   Esperado no 84710382: diferentes 0 · 2ª achou menor 0 · sem dupla conferência 0. Na versão antiga (a714c31d) acha passada a mais em 24 + 32 chapas.
   Rodar: python3 tools/sondas/rodar.py tools/sondas/p01_passadas_conferencia.js   (servidor e Chromium como no topo do rodar.py; leva alguns minutos)
   Conta com a caixa "Contar tiras mais finas que o disco" MARCADA (cortes + cortesTiraFina): acrescente --url 'http://127.0.0.1:8765/editor.html?lang=pt&marcada=1'.
   Nessa conta o exaustivo e o bnb cobram cada lado da peça com sobra ≥ 0,5 mm.
   Na marcada, as 9 diferenças (de 547) são ESPERADAS: o app soma as tiras da sequência física (opção A, Chefe 01/12), e a sonda mostra o mínimo próprio só pra informação.
*/
(function(){var b=document.getElementById('stdbody');for(var q=b;q;q=q.parentElement){if(getComputedStyle(q).position==='fixed'){q.style.display='none';break}}})();
        var R={},e0=__errs.length;window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};
        /* algoritmo INDEPENDENTE: cortes pelas folgas da projeção das peças em cada eixo (varredura), sem regra de peça sozinha, memória por CONJUNTO de peças + retângulo, exaustivo */
        var exato=function(used,W,H,kf,lim){var E=0.5,P=used.map(function(u){return [u.x,u.y,u.x+u.w,u.y+u.h]}),memo=new Map(),nos=0;
          var resolve=function(ids,x0,y0,x1,y1){if(++nos>lim)throw 'lim';if(!ids.length)return 0;
            if(ids.length===1){var p=P[ids[0]],T=kf-E;if(MARC)return [p[0]-x0,p[1]-y0,x1-p[2],y1-p[3]].filter(function(w){return w>=E}).length;if(p[0]-x0<T&&p[1]-y0<T&&x1-p[2]<T&&y1-p[3]<T)return 0}
            var k=ids.join('.')+'|'+Math.round(x0)+','+Math.round(y0)+','+Math.round(x1)+','+Math.round(y1);if(memo.has(k))return memo.get(k);
            var best=Infinity;
            for(var ax=0;ax<2;ax++){var lo=ax?y0:x0,hi=ax?y1:x1,iv=ids.map(function(i){return [P[i][ax],P[i][ax+2]]}).sort(function(a,b){return a[0]-b[0]}),U=[];
              iv.forEach(function(v){if(U.length&&v[0]<U[U.length-1][1]-E)U[U.length-1][1]=Math.max(U[U.length-1][1],v[1]);else U.push([v[0],v[1]])});
              var gaps=[];var prev=lo;U.forEach(function(u){gaps.push([prev,u[0]]);prev=u[1]});gaps.push([prev,hi]);
              gaps.forEach(function(g){if(g[1]-g[0]<kf-E)return;[g[0],g[1]-kf].forEach(function(c){if(c<lo-E||c+kf>hi+E)return;if(Math.abs(c-lo)<E&&Math.abs(c+kf-hi)<E)return;
                var A=ids.filter(function(i){return P[i][ax+2]<=c+E}),B=ids.filter(function(i){return P[i][ax]>=c+kf-E});if(A.length+B.length!==ids.length)return;
                var ra=ax?[x0,y0,x1,c]:[x0,y0,c,y1],rb=ax?[x0,c+kf,x1,y1]:[c+kf,y0,x1,y1];if((ra[2]-ra[0]<E||ra[3]-ra[1]<E)&&A.length)return;if((rb[2]-rb[0]<E||rb[3]-rb[1]<E)&&B.length)return;
                if(c<=lo+E&&!A.length&&B.length===ids.length&&Math.abs(c+kf-lo)<E)return;
                var v=1+resolve(A,ra[0],ra[1],ra[2],ra[3])+resolve(B,rb[0],rb[1],rb[2],rb[3]);if(v<best)best=v})})}
            memo.set(k,best);return best};
          return resolve(P.map(function(_,i){return i}),0,0,W,H)};

        /* 2ª conferência: busca com corte por cota (branch and bound), mesma regra de corte do exaustivo, só responde "existe com menos?" */
        var bnb=function(used,W,H,kf,alvo,lim){var E=0.5,P=used.map(function(u){return [u.x,u.y,u.x+u.w,u.y+u.h]}),memo=new Map(),nos=0;
          var cands=function(ids,x0,y0,x1,y1){var C=[];
            for(var ax=0;ax<2;ax++){var lo=ax?y0:x0,hi=ax?y1:x1,iv=ids.map(function(i){return [P[i][ax],P[i][ax+2]]}).sort(function(a,b){return a[0]-b[0]}),U=[];
              iv.forEach(function(v){if(U.length&&v[0]<U[U.length-1][1]-E)U[U.length-1][1]=Math.max(U[U.length-1][1],v[1]);else U.push([v[0],v[1]])});
              var gaps=[];var prev=lo;U.forEach(function(u){gaps.push([prev,u[0]]);prev=u[1]});gaps.push([prev,hi]);
              gaps.forEach(function(g){if(g[1]-g[0]<kf-E)return;[g[0],g[1]-kf].forEach(function(c){if(c<lo-E||c+kf>hi+E)return;if(Math.abs(c-lo)<E&&Math.abs(c+kf-hi)<E)return;
                var A=ids.filter(function(i){return P[i][ax+2]<=c+E}),B=ids.filter(function(i){return P[i][ax]>=c+kf-E});if(A.length+B.length!==ids.length)return;
                var ra=ax?[x0,y0,x1,c]:[x0,y0,c,y1],rb=ax?[x0,c+kf,x1,y1]:[c+kf,y0,x1,y1];if((ra[2]-ra[0]<E||ra[3]-ra[1]<E)&&A.length)return;if((rb[2]-rb[0]<E||rb[3]-rb[1]<E)&&B.length)return;
                if(c<=lo+E&&!A.length&&B.length===ids.length&&Math.abs(c+kf-lo)<E)return;C.push({A:A,B:B,ra:ra,rb:rb})})})}
            C.sort(function(p,q){return Math.abs(p.A.length-p.B.length)-Math.abs(q.A.length-q.B.length)});return C};
          var lbOf=function(ids,r){if(!ids.length)return 0;var m=memo.get(ids.join('.')+'|'+r.map(Math.round).join(','));return Math.max(ids.length-1,m?(m.ex!=null?m.ex:m.lo):0)};
          var solve=function(ids,x0,y0,x1,y1,ub){if(++nos>lim)throw 'lim';if(!ids.length)return 0;
            if(ids.length===1){var p=P[ids[0]],T=kf-E;if(MARC)return [p[0]-x0,p[1]-y0,x1-p[2],y1-p[3]].filter(function(w){return w>=E}).length;if(p[0]-x0<T&&p[1]-y0<T&&x1-p[2]<T&&y1-p[3]<T)return 0}
            var k=ids.join('.')+'|'+[x0,y0,x1,y1].map(Math.round).join(','),m=memo.get(k)||{lo:ids.length-1,ex:null};
            if(m.ex!=null)return m.ex;if(m.lo>ub)return m.lo;
            var best=Infinity,minLB=Infinity,C=cands(ids,x0,y0,x1,y1);
            for(var j=0;j<C.length;j++){var c=C[j],u=Math.min(ub,best-1),la=lbOf(c.A,c.ra),lb=lbOf(c.B,c.rb);
              if(1+la+lb>u){minLB=Math.min(minLB,1+la+lb);continue}
              var a=solve(c.A,c.ra[0],c.ra[1],c.ra[2],c.ra[3],u-1-lb);if(a>u-1-lb){minLB=Math.min(minLB,1+a+lb);continue}
              var b=solve(c.B,c.rb[0],c.rb[1],c.rb[2],c.rb[3],u-1-a);if(b>u-1-a){minLB=Math.min(minLB,1+a+b);continue}
              best=1+a+b}
            if(best<=ub){m.ex=best;memo.set(k,m);return best}
            m.lo=Math.max(m.lo,minLB);memo.set(k,m);return m.lo};
          var v=solve(P.map(function(_,i){return i}),0,0,W,H,alvo);return {v:v,nos:nos}};
        var cotaInf=function(used,W,H){var a=used.reduce(function(t,u){return t+u.w*u.h},0);return used.length-1+(W*H-a>1?1:0)};
        var MARC=/[?&]marcada=1/.test(location.search);var bnbMenorEx=0,bnbOkEx=0,bnbIncoer=0,LIM2=20000000,pelaCota=0,provado=0,menor=0,semConf=0,semL=[],tB=0;var L=[],tot=0,ok=0,dif=[],acima=0,margens={},teto=0,nmax=0;
        var roda=function(nome){var P=sheetPlan();P.groups.forEach(function(g){g.sheets.forEach(function(s,i){var sob=i<(g.nSob||0),W=sob&&s.sob&&s.sob.w?s.sob.w-2*P.ref:P.SW,H=sob&&s.sob&&s.sob.h?s.sob.h-2*P.ref:P.SH,pc=passadasChapa(s.used,W,H,P.kf),meu=pc.cortes===null?null:pc.cortes+(MARC?pc.cortesTiraFina:0),lb=cotaInf(s.used,W,H);if(meu===null)return;tot++;
          var ex=null;try{ex=exato(s.used,W,H,P.kf,400000)}catch(e){ex=null}
          if(ex!==null){try{var r3=bnb(s.used,W,H,P.kf,meu-1,LIM2);if(r3.v<=meu-1)bnbMenorEx++;else bnbOkEx++;if(r3.v<=meu-1&&r3.v!==ex)bnbIncoer++}catch(e){};nmax=Math.max(nmax,s.used.length);if(ex===meu)ok++;else if(dif.length<5)dif.push(nome+' chapa '+(i+1)+' ('+s.used.length+' peças): meu '+meu+' × exato '+ex)}
          else{acima++;var m=meu-lb;margens[m]=(margens[m]||0)+1;teto=Math.max(teto,s.used.length);
            if(m===0){pelaCota++}else{var t0=performance.now();try{var r2=bnb(s.used,W,H,P.kf,meu-1,LIM2);if(r2.v<=meu-1){menor++;if(dif.length<8)dif.push(nome+' chapa '+(i+1)+': 2ª conf. achou '+r2.v+' < meu '+meu)}else provado++;}catch(e){semConf++;semL.push(nome+' ch'+(i+1)+' ('+s.used.length+'p, meu '+meu+', cota '+lb+')')}tB=Math.max(tB,performance.now()-t0)}}
          if(meu<lb)dif.push(nome+': ABAIXO da cota inferior '+meu+'<'+lb)})})};
        for(const fn of ['demoScene','demoSala','demoCloset','demoCores']){loadState(initLimpo());window[fn]();draw();roda(fn)}
        CATS.forEach(function(c){(c.it||[]).forEach(function(it){var t=typeof it==='number'?TPL[it]:it;if(t&&!t.act&&t.w&&t.h&&L.map(function(x){return x.n}).indexOf(t.n)<0)L.push(t)})});
        for(var i=0;i<L.length;i++){loadState(initLimpo());S.env='cozinha';S.W=4000;S.H=2700;S.mods=[];draw();try{newTpl(JSON.parse(JSON.stringify(L[i])))}catch(_){continue}draw();roda(L[i].n)}
        R.modo=MARC?'tira fina MARCADA (cortes + cortesTiraFina)':'tira fina desmarcada (cortes)';R.exato='chapas '+tot+' · conferidas pelo exaustivo '+(tot-acima)+' (até '+nmax+' peças) · iguais '+ok+' · diferentes '+(tot-acima-ok);
        R.dif=dif.join(' | ')||'nenhuma';
        R.acimaDoLimite=acima+' chapas (até '+teto+' peças) · margem meu − cota inferior: '+Object.keys(margens).sort(function(a,b){return a-b}).map(function(k){return k+'→'+margens[k]}).join(', ');
        R.segunda='acima do limite '+acima+' · provadas pela cota inferior (meu = peças−1 [+1 sobra]) '+pelaCota+' · provadas pela 2ª conferência (não existe com menos) '+provado+' · 2ª achou menor '+menor+' · sem dupla conferência '+semConf+' · maior tempo '+Math.round(tB)+' ms';R.bnbNasExatas='sem menor '+bnbOkEx+' · achou menor '+bnbMenorEx+' · menor diferente do exaustivo '+bnbIncoer;R.sem=semL.join(' | ');
        R.errs=__errs.length-e0;return JSON.stringify(R)
