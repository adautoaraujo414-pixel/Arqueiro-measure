/* SONDA DOS TEXTOS DO DESENHO 2D (Adauto 02/12: "nomes em cima de nomes"; pedido do Chefe de ampliar a varredura dos cabeçalhos).
   Só mede; para o print desenha molduras vermelhas por cima da página (não entram no projeto nem no SVG).
   Uso: __d2Sonda({marca:true}) com o desenho 2D na tela.
   Dono de cada texto (pra dizer o que sobra por dono):
     camada  = dentro do grupo #cotas2 (camada 📐 "cotas reais")           → Claude 3
     dataq   = texto com data-q ou dentro de um grupo [data-cota]          → Claude 6
     outro   = o resto do desenho (totais roxos, pedra, cuba, nomes…)      → sem dono definido
   Achados:
     par        = dois textos cujos retângulos se cruzam em mais de 2 px nos dois sentidos
     botao      = texto do desenho embaixo de um botão que fica por cima do desenho
     fora       = texto que passa da borda do desenho
     colado     = dois textos a menos de 3 px um do outro na mesma faixa (moldura roxa no print)
     riscado    = linha de cota de outro grupo atravessando o miolo do texto (moldura azul)
     miudo      = texto com menos de 9 px de altura na tela */
window.__d2Sonda=function(op){op=op||{};
  var sv=document.getElementById('svg');if(!sv)return {erro:'sem #svg'};try{var r0=sv.getBoundingClientRect();if(r0.top<0||r0.bottom>innerHeight)sv.scrollIntoView({block:'center'})}catch(_){}
  [].forEach.call(document.querySelectorAll('[data-d2m]'),function(x){x.remove()});
  var S0=sv.getBoundingClientRect(),cam=document.getElementById('cotas2');
  var dono=function(t){if(cam&&cam.contains(t))return 'camada';if(t.hasAttribute('data-q')||t.closest('[data-cota]'))return 'dataq';return 'outro'};
  var vis=function(t){for(var p=t;p&&p!==sv.parentElement;p=p.parentElement){var c=getComputedStyle(p);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)return false}return true};
  var T=[];[].forEach.call(sv.querySelectorAll('text'),function(t){var s=t.textContent.replace(/\s+/g,' ').trim();if(!s||!vis(t))return;var r=t.getBoundingClientRect();if(r.width<1||r.height<1)return;
    /* altura da letra na tela: o tamanho da fonte × a escala do desenho (texto em pé tem a caixa deitada) */
    var m=t.getCTM?t.getScreenCTM():null,esc=m?Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)):1,fs=parseFloat(getComputedStyle(t).fontSize)||0;
    T.push({s:s.slice(0,34),d:dono(t),x0:r.left,y0:r.top,x1:r.right,y1:r.bottom,px:Math.round(fs*esc*10)/10,q:t.getAttribute('data-q')||''})});
  var cruza=function(a,b,f){var ix=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),iy=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);return ix>f&&iy>f?[Math.round(ix),Math.round(iy)]:null};
  var pares=[],cont={};for(var i=0;i<T.length;i++)for(var j=i+1;j<T.length;j++){var c=cruza(T[i],T[j],2);if(!c)continue;var k=[T[i].d,T[j].d].sort().join(' × ');cont[k]=(cont[k]||0)+1;pares.push({a:T[i].s,b:T[j].s,donos:k,px:c[0]+'x'+c[1],i:i,j:j})}
  /* colado: não se cruzam, mas ficam a menos de 3 px um do outro na mesma faixa (lê-se como um texto só) */
  var colados=[],contC={};for(var i=0;i<T.length;i++)for(var j=i+1;j<T.length;j++){var a=T[i],b=T[j];if(cruza(a,b,2))continue;var gx=Math.max(a.x0,b.x0)-Math.min(a.x1,b.x1),gy=Math.max(a.y0,b.y0)-Math.min(a.y1,b.y1),sy=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0),sx=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0);
    if((gx<3&&sy>Math.min(a.y1-a.y0,b.y1-b.y0)*.5)||(gy<3&&sx>Math.min(a.x1-a.x0,b.x1-b.x0)*.5)){var k=[a.d,b.d].sort().join(' × ');contC[k]=(contC[k]||0)+1;colados.push({a:a.s,b:b.s,donos:k,i:i,j:j})}}
  /* linha: uma linha de cota de OUTRO grupo atravessa o miolo do texto (o texto fica riscado) */
  var riscados=[],contL={};var linhas=[];[].forEach.call(sv.querySelectorAll('line'),function(l){if(!vis(l))return;var m=l.getScreenCTM();if(!m)return;var P=function(x,y){return [m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]},p=P(+l.getAttribute('x1'),+l.getAttribute('y1')),q=P(+l.getAttribute('x2'),+l.getAttribute('y2'));if(Math.hypot(q[0]-p[0],q[1]-p[1])<6)return;linhas.push({p:p,q:q,g:l.closest('[data-cota]')||l.parentElement})});
  var corta=function(p,q,r){/* segmento × retângulo (Liang–Barsky) */var dx=q[0]-p[0],dy=q[1]-p[1],t0=0,t1=1,P_=[-dx,dx,-dy,dy],Q_=[p[0]-r.x0,r.x1-p[0],p[1]-r.y0,r.y1-p[1]];for(var k=0;k<4;k++){if(P_[k]===0){if(Q_[k]<0)return 0}else{var t=Q_[k]/P_[k];if(P_[k]<0){if(t>t1)return 0;if(t>t0)t0=t}else{if(t<t0)return 0;if(t<t1)t1=t}}}return (t1-t0)*Math.hypot(dx,dy)};
  var els=sv.querySelectorAll('text'),ix=0,mapa=[];[].forEach.call(els,function(t){var s2=t.textContent.replace(/\s+/g,' ').trim();if(!s2||!vis(t))return;var r=t.getBoundingClientRect();if(r.width<1||r.height<1)return;mapa.push(t)});
  T.forEach(function(t,ti){var el=mapa[ti],g=el?(el.closest('[data-cota]')||el.parentElement):null,mi={x0:t.x0+2,y0:t.y0+(t.y1-t.y0)*.3,x1:t.x1-2,y1:t.y1-(t.y1-t.y0)*.3};if(mi.x1<=mi.x0)return;
    for(var k=0;k<linhas.length;k++){var L=linhas[k];if(L.g===g)continue;if(corta(L.p,L.q,mi)>4){contL[t.d]=(contL[t.d]||0)+1;riscados.push({texto:t.s,dono:t.d,i:ti});break}}});
  /* botões por cima do desenho */
  var B=[].filter.call(document.querySelectorAll('button,[role=button]'),function(b){var r=b.getBoundingClientRect();if(r.width<1||r.height<1)return false;var c=getComputedStyle(b);if(c.display==='none'||c.visibility==='hidden')return false;return r.left<S0.right&&r.right>S0.left&&r.top<S0.bottom&&r.bottom>S0.top});
  var bot=[],contB={};B.forEach(function(b){var r=b.getBoundingClientRect(),R={x0:r.left,y0:r.top,x1:r.right,y1:r.bottom},nm=b.id?'#'+b.id:(b.title||b.textContent.trim().slice(0,14)||'botão');T.forEach(function(t,ti){var c=cruza(t,R,2);if(c){contB[t.d]=(contB[t.d]||0)+1;bot.push({texto:t.s,dono:t.d,botao:nm,px:c[0]+'x'+c[1],i:ti})}})});
  var fora=T.filter(function(t){return t.x0<S0.left-1||t.x1>S0.right+1||t.y0<S0.top-1||t.y1>S0.bottom+1}).map(function(t){return {texto:t.s,dono:t.d}});
  var miudo=T.filter(function(t){return t.px>0&&t.px<9}).map(function(t){return {texto:t.s,dono:t.d,px:t.px}});
  if(op.marca){var mk=function(t,cor){var d=document.createElement('div');d.setAttribute('data-d2m','1');d.style.cssText='position:fixed;z-index:99999;pointer-events:none;box-sizing:border-box;border:1.5px solid '+cor+';left:'+t.x0+'px;top:'+t.y0+'px;width:'+(t.x1-t.x0)+'px;height:'+(t.y1-t.y0)+'px';document.body.appendChild(d)};
    var ja={};pares.forEach(function(p){[p.i,p.j].forEach(function(k){if(!ja[k]){ja[k]=1;mk(T[k],'#e11d48')}})});bot.forEach(function(b){if(!ja[b.i]){ja[b.i]=1;mk(T[b.i],'#f59e0b')}});colados.forEach(function(p){[p.i,p.j].forEach(function(k){if(!ja[k]){ja[k]=1;mk(T[k],'#7c3aed')}})});riscados.forEach(function(b){if(!ja[b.i]){ja[b.i]=1;mk(T[b.i],'#0ea5e9')}})}
  var porDono={};T.forEach(function(t){porDono[t.d]=(porDono[t.d]||0)+1});
  return {tela:innerWidth+'x'+innerHeight,desenho:[Math.round(S0.left+scrollX),Math.round(S0.top+scrollY),Math.round(S0.width),Math.round(S0.height)],camadaLigada:!!(cam&&cam.querySelector('text')),textos:T.length,porDono:porDono,
    pares:pares.length,paresPorDono:cont,exemplos:pares.slice(0,40).map(function(p){return {a:p.a,b:p.b,donos:p.donos,px:p.px}}),botoes:bot.length,botoesPorDono:contB,exBotoes:bot.slice(0,20).map(function(b){return {texto:b.texto,dono:b.dono,botao:b.botao,px:b.px}}),colados:colados.length,coladosPorDono:contC,exColados:colados.slice(0,30).map(function(p){return {a:p.a,b:p.b,donos:p.donos}}),riscados:riscados.length,riscadosPorDono:contL,exRiscados:riscados.slice(0,30).map(function(p){return {texto:p.texto,dono:p.dono}}),fora:fora,miudo:miudo};
};
