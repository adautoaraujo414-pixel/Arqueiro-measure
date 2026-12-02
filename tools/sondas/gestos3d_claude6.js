// Sonda do Claude 6 (02/12): gestos do 3D (órbita toque/caneta/mouse, pinça, roda, toque em peça) — câmera muda, dados não. Rodar no console com o editor aberto.
try{var W=function(t){return new Promise(function(r){setTimeout(r,t)})};window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};window.ambMsg=function(){};var R=[];
demoScene();await W(400);open3D();await W(600);var cv=document.getElementById('cv3'),rb=cv.getBoundingClientRect();
var H=function(){return JSON.stringify(S.mods)+JSON.stringify(S.stones)+JSON.stringify(S.fr||[])},h0=H();
var ev=function(t,x,y,id,pt,extra){var o=Object.assign({bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:id,pointerType:pt,isPrimary:id===1,button:0,buttons:t==='pointerup'?0:1,pressure:t==='pointerup'?0:.5},extra||{});cv.dispatchEvent(new PointerEvent(t,o))};
var arrasta=async function(pt,x0,y0,dx,dy,n){ev('pointerdown',x0,y0,1,pt);for(var i=1;i<=n;i++){ev('pointermove',x0+dx*i/n,y0+dy*i/n,1,pt);await W(16)}ev('pointerup',x0+dx,y0+dy,1,pt);await W(80)};
var cam=function(){var c=window.__camGet?__camGet():null;return c||[window.yaw3,window.pitch3,window.zoom3]};
// 1) órbita com toque e caneta numa área vazia (canto de cima à esquerda do canvas)
var ex=rb.left+rb.width*0.08,ey=rb.top+rb.height*0.15;
for(const pt of ['touch','pen','mouse']){var pm0=JSON.stringify(PM3.X)+JSON.stringify(PM3.Y);await arrasta(pt,ex,ey,120,40,12);var pm1=JSON.stringify(PM3.X)+JSON.stringify(PM3.Y);R.push('órbita '+pt+': câmera mudou '+(pm0!==pm1)+' · dados iguais '+(H()===h0)+' · seleção '+(window.SEL3&&SEL3.pk||'-'))}
// 2) pinça (2 dedos) e roda
var z0=JSON.stringify(PM3.X);var cx=rb.left+rb.width/2,cy=rb.top+rb.height/2;ev('pointerdown',cx-40,cy,1,'touch');ev('pointerdown',cx+40,cy,2,'touch');for(var i=1;i<=10;i++){ev('pointermove',cx-40-i*8,cy,1,'touch');ev('pointermove',cx+40+i*8,cy,2,'touch');await W(16)}ev('pointerup',cx-120,cy,1,'touch');ev('pointerup',cx+120,cy,2,'touch');await W(100);
R.push('pinça: zoom mudou '+(JSON.stringify(PM3.X)!==z0)+' · dados iguais '+(H()===h0));
var z1=JSON.stringify(PM3.X);cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,clientX:cx,clientY:cy,deltaY:-120}));await W(100);R.push('roda: zoom mudou '+(JSON.stringify(PM3.X)!==z1)+' · dados iguais '+(H()===h0));
// 3) toque em peça: projeta o centro de portas/frentes e toca
var P=PM3,proj=function(x,y,z){var w=P.W[0]*x+P.W[1]*y+P.W[2]*z+P.W[3],X=(P.X[0]*x+P.X[1]*y+P.X[2]*z+P.X[3])/w,Y=(P.Y[0]*x+P.Y[1]*y+P.Y[2]*z+P.Y[3])/w;return [rb.left+(X+1)/2*rb.width,rb.top+(1-Y)/2*rb.height]};
__cam(.6,.35,1);await W(200);P=PM3;var alvos=__boxes().filter(function(b){return b.pk&&/^(Porta|Frente de gaveta)/.test(b.pk)&&b.x1-b.x0>150&&b.y1-b.y0>150}).slice(0,8),ok=0,err=[];
for(const b of alvos){var c=proj((b.x0+b.x1)/2,(b.y0+b.y1)/2,b.z1+1);if(c[0]<rb.left||c[0]>rb.right||c[1]<rb.top||c[1]>rb.bottom)continue;try{window.SEL3=null}catch(_){}ev('pointerdown',c[0],c[1],1,'touch');ev('pointerup',c[0],c[1],1,'touch');await W(350);var s=window.SEL3,mi=parseInt(String(b.nm),10);if(s&&s.pk===b.pk&&s.mi===mi)ok++;else err.push(b.nm+'/'+b.pk+' → '+(s?s.mi+':'+s.pk:'nada'))}
R.push("toque em peça (só confere que não muda nada além de abrir/fechar a porta): dados iguais ou só abertura "+(H()===h0||/"od"|"dop"/.test(H())));
return R.join('\n')}catch(e){return 'ERRO '+e.stack}
