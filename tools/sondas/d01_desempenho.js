/* d01 · LINHA DE BASE DE DESEMPENHO (P04, Evolução profissional · Adauto 28/11) · Claude 4
   Só mede: não muda código nem projeto (o projeto de teste é montado em memória e não é salvo).
   Projetos: P (1 balcão), M (cozinha de ~11 módulos com pedra e geladeira), G (cozinha + 2 paredes laterais + roupeiro + painel, ~35 módulos).
   Tempos em ms (mediana e pior de N repetições), no motor de verdade do app (Chromium headless; no 3D o WebGL é por software,
   então o 3D aqui é a referência relativa ANTES × DEPOIS, não o número do aparelho).
   Uso: python3 tools/sondas/rodar.py tools/sondas/d01_desempenho.js --porta P --url ... (janela pelo rodar) [--semente com window.__D01={so:'P'|'M'|'G',n:N}] */
window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};window.ambMsg=function(){};
var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})},RAF=function(){return new Promise(function(r){requestAnimationFrame(function(){r()})})};
var ARG=window.__D01||{},N=ARG.n||7;
var T=function(n){var it=null;CATS.forEach(function(c){(c.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(!it&&t&&t.n===n&&!t.act)it=t})});if(!it)TPL.forEach(function(t){if(!it&&t&&t.n===n)it=t});return it?JSON.parse(JSON.stringify(it)):null};
var put=function(n,x,wing){var t=T(n);if(!t)return null;var n0=S.mods.length;newTpl(t);if(S.mods.length===n0)return null;/* sem lugar: o app não criou */var m=S.mods[S.mods.length-1];if(x!==undefined)m.x=x;if(wing)m.wing=wing;return m};
var st=function(a){a=a.slice().sort(function(p,q){return p-q});var md=a[Math.floor(a.length/2)];return {med:Math.round(md*10)/10,max:Math.round(a[a.length-1]*10)/10}};
var vez=async function(fn,n,assinc){var a=[];for(var i=0;i<(n||N);i++){var t0=performance.now();var r=fn(i);if(assinc)await r;a.push(performance.now()-t0);await W(5)}return st(a)};
function montaP(){S.env='cozinha';S.room='cozinha';S.W=3000;S.H=2700;put('Balcão 2 portas',600)}
function montaM(){S.env='cozinha';S.room='cozinha';S.W=4200;S.H=2700;var x=0;['Balcão 2 portas','Gaveteiro 4 gavetas','Balcão 2 portas','Balcão 2 portas'].forEach(function(n){var m=put(n,x);if(m)x+=m.w});x=0;['Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas'].forEach(function(n){var m=put(n,x);if(m)x+=m.w});var t=put('Torre quente (forno)',x+50);try{addStone()}catch(_){}try{var g=apAdd('geladeira',0);if(g)g.x=3400}catch(_){}}
function montaG(){montaM();S.W=6000;S.RD=4200;try{addWing('e');addWing('d')}catch(_){}
 var x=0;['Balcão 2 portas','Gaveteiro 4 gavetas','Balcão 2 portas','Balcão 2 portas'].forEach(function(n){var m=put(n,x,'e');if(m)x+=m.w});x=0;['Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas','Aéreo 2 portas'].forEach(function(n){var m=put(n,x,'e');if(m)x+=m.w});
 x=0;['Guarda-roupa 2 vãos','Guarda-roupa de correr com torre por dentro'].forEach(function(n){var m=put(n,x,'d');if(m)x+=m.w+10});
 x=4300;['Balcão 2 portas','Gaveteiro 4 gavetas','Balcão 2 portas'].forEach(function(n){var m=put(n,x);if(m)x+=m.w});
 try{var p=rpNew({x:300,b:0,w:1500,h:2600});if(p)p.wall='d'}catch(_){}draw()}
var cv=function(){return document.getElementById('cv3')};
async function mede(nome,monta){var R={projeto:nome};
 /* abrir: o mesmo caminho de abrir um projeto salvo (loadState → draw → panel) */
 loadState(initLimpo());monta();S.m=S.mods[0]||null;draw();var js=JSON.stringify(snapState());R.modulos=S.mods.length;R.porParede={fundo:S.mods.filter(function(m){return !m.wing}).length,esq:S.mods.filter(function(m){return m.wing==='e'}).length,dir:S.mods.filter(function(m){return m.wing==='d'}).length};R.pecas=S.mods.reduce(function(s,m){try{return s+partsOf(m).length}catch(_){return s}},0);R.kb=Math.round(js.length/1024);
 R.abrir=await vez(function(){loadState(JSON.parse(js));S.m=S.mods[0]||null;draw();panel()},5);
 S.m=S.mods[0]||null;S.tab=0;panel();
 R.draw=await vez(function(){draw()});R.panel=await vez(function(){panel()});
 /* quantas vezes o partsOf roda num draw (rebuild parcial: o ideal é 1 por módulo mudado) */var po=window.partsOf,nP=0;window.partsOf=function(){nP++;return po.apply(this,arguments)};draw();window.partsOf=po;R.partsOfPorDraw=nP;
 /* 2D: 1 toque no módulo (escolhe) · o tempo até o próximo quadro */var sv=document.getElementById('svg');sv.scrollIntoView({block:'center'});var g=sv.querySelector('#mod[data-mi="'+(S.mods.length-1)+'"] rect[data-mi]')||sv.querySelector('#mod rect[data-mi]');
 if(g){var r=g.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height*.3;R.toque2D=await vez(async function(i){var tg=document.elementFromPoint(X,Y)||g,o={bubbles:true,cancelable:true,pointerId:300+i,clientX:X,clientY:Y,isPrimary:true,pointerType:'touch'};tg.dispatchEvent(new PointerEvent('pointerdown',o));tg.dispatchEvent(new PointerEvent('pointerup',o));tg.dispatchEvent(new MouseEvent('click',o));await RAF()},N,true);await W(400)}
 R.zoom2D=await vez(function(i){zoom(i%2?1/1.4:1.4)});VB.x=0;VB.y=0;VB.w=900;VB.h=560;setVB();
 /* 2D → 3D: abrir até o 1º quadro desenhado */S.m=null;draw();var a3=[];for(var k=0;k<3;k++){var t0=performance.now();open3D();await RAF();await RAF();a3.push(performance.now()-t0);document.getElementById('v3x').click();await W(150)}R.abrir3D=st(a3);
 open3D();await W(400);R.re3=await vez(function(){re3()},5);
 /* um quadro do 3D (render): mudar a câmera redesenha */var yw=.6;R.quadro3D=await vez(async function(i){window.__cam(.6+(i%5)*.05,.35,1);await RAF()},20,true);/* o __cam pede o desenho; o quadro sai no próximo requestAnimationFrame */R.fpsTeorico=Math.round(1000/Math.max(1,R.quadro3D.med));
 /* girar com o dedo: arrasto de verdade no #cv3 por 60 quadros; FPS = quadros/segundo e o pior intervalo entre quadros */var c=cv(),cr=c.getBoundingClientRect(),cx=cr.left+cr.width/2,cy=cr.top+cr.height/2,pe=function(n,x,y){c.dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,pointerId:77,clientX:x,clientY:y,isPrimary:true,pointerType:'touch'}))};
 pe('pointerdown',cx,cy);var fr=[],t1=performance.now(),last=t1;for(var f=1;f<=60;f++){pe('pointermove',cx+f*3,cy+Math.sin(f/9)*20);await RAF();var nw=performance.now();fr.push(nw-last);last=nw}pe('pointerup',cx+180,cy);var dur=performance.now()-t1;R.girar={fps:Math.round(60/(dur/1000)),piorQuadroMs:Math.round(Math.max.apply(null,fr)),medioMs:Math.round(dur/60*10)/10};
 /* zoom do 3D na roda (no ponto do cursor) até o quadro */R.zoom3D=await vez(async function(i){c.dispatchEvent(new WheelEvent('wheel',{deltaY:i%2?100:-100,clientX:cx+40,clientY:cy-30,bubbles:true,cancelable:true}));await RAF()},10,true);
 /* toque no 3D (escolher peça) */R.toque3D=await vez(function(i){try{__sel3(-99999,-99999)}catch(_){}window.SEL3=null;__sel3(cx+(i%3)*10,cy+(i%2)*10)},10);
 /* 3D → 2D */var a2=[];for(var q=0;q<3;q++){var t2=performance.now();document.getElementById('v3x').click();await RAF();a2.push(performance.now()-t2);open3D();await W(300)}R.voltar2D=st(a2);document.getElementById('v3x').click();await W(100);
 /* contexto na troca 2D↔3D: o módulo escolhido continua? a câmera do 3D volta onde estava? */try{var mi_=Math.min(2,S.mods.length-1);S.m=S.mods[mi_];draw();panel();open3D();await W(300);var c0=JSON.stringify(window.org3api&&org3api.cam?org3api.cam():null);window.__cam(1.1,.5,1.7);await RAF();var c1=org3api.cam();document.getElementById('v3x').click();await W(150);var mesmo2D=S.m===S.mods[mi_];open3D();await W(300);var c2=org3api.cam();document.getElementById('v3x').click();await W(100);R.contexto={moduloEscolhido3D:'mantém '+mesmo2D,camera:(Math.abs(c2.yaw-c1.yaw)<.01&&Math.abs(c2.zoom-c1.zoom)<.01)?'volta onde estava':'volta pra vista inicial (yaw '+(Math.round(c2.yaw*100)/100)+', zoom '+(Math.round(c2.zoom*100)/100)+')'}}catch(e){R.contexto='erro '+e}
 return R}
var OUT={tela:innerWidth+'×'+innerHeight,dpr:devicePixelRatio,ua:/Mobile|Android|iPhone/.test(navigator.userAgent)?'celular':'computador',proj:[]};
var L=[['P',montaP],['M',montaM],['G',montaG]].filter(function(q){return !ARG.so||ARG.so===q[0]});
for(var i=0;i<L.length;i++){try{OUT.proj.push(await mede(L[i][0],L[i][1]))}catch(e){OUT.proj.push({projeto:L[i][0],erro:String(e&&e.stack||e).slice(0,300)})}}
return JSON.stringify(OUT);
