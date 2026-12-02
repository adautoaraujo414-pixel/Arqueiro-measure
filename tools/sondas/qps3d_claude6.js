// Sonda do Claude 6 (02/12): tempo por quadro girando a câmera (requestAnimationFrame) na demoScene e num projeto de 29 módulos. Comparar versões na mesma máquina.
try{var W=function(t){return new Promise(function(r){setTimeout(r,t)})};window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};window.ambMsg=function(){};var R=[];
demoScene();await W(400);open3D();await W(600);var cv=document.getElementById('cv3'),rb=cv.getBoundingClientRect();__cam(.6,.35,1);await W(200);
var ev=function(t,x,y,id,pt){cv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:id,pointerType:pt,isPrimary:true,button:0,buttons:t==='pointerup'?0:1}))};
var P=PM3,proj=function(x,y,z){var w=P.W[0]*x+P.W[1]*y+P.W[2]*z+P.W[3],X=(P.X[0]*x+P.X[1]*y+P.X[2]*z+P.X[3])/w,Y=(P.Y[0]*x+P.Y[1]*y+P.Y[2]*z+P.Y[3])/w;return [rb.left+(X+1)/2*rb.width,rb.top+(1-Y)/2*rb.height]};
var b=__boxes().filter(function(b){return b.pk&&/^Porta/.test(b.pk)&&b.x1-b.x0>150})[0],mi=parseInt(String(b.nm),10),a0=JSON.parse(JSON.stringify(S.mods[mi]));var c=proj((b.x0+b.x1)/2,(b.y0+b.y1)/2,b.z1+1);var pk=__pick(c[0]-rb.left,c[1]-rb.top);
ev('pointerdown',c[0],c[1],1,'touch');ev('pointerup',c[0],c[1],1,'touch');await W(400);var a1=S.mods[mi];var dif=function(o,n,p){var r=[];Object.keys(Object.assign({},o,n)).forEach(function(k){if(JSON.stringify(o[k])!==JSON.stringify(n[k])){if(o[k]&&n[k]&&typeof o[k]==='object')r=r.concat(dif(o[k],n[k],p+k+'.'));else r.push(p+k+' '+JSON.stringify(o[k])+'→'+JSON.stringify(n[k]))}});return r};
R.push('toque na '+b.nm+' (__pick '+(pk&&pk.nm)+'): mudou '+dif(a0,a1,'').join(', ')+' · outros módulos iguais');
// FPS: girar 60 quadros
var t=[],r0=window.renderGL;var raf=function(){return new Promise(function(r){requestAnimationFrame(function(){r()})})};var med=async function(){await raf();var ts=[],a=performance.now();for(var i=0;i<90;i++){__cam(.6+i*0.04,.35,1);await raf();var b=performance.now();ts.push(b-a);a=b}ts.sort(function(a,b){return a-b});return 'quadro mediana '+ts[45].toFixed(1)+' ms · p90 '+ts[81].toFixed(1)+' ms (≈'+Math.round(1000/ts[45])+' qps)'};
R.push('demoScene ('+S.mods.length+' módulos): '+(await med()));
var base=JSON.parse(JSON.stringify(S.mods));S.W=12000;for(var k=1;k<5;k++)base.forEach(function(m){var c2=JSON.parse(JSON.stringify(m));if(!c2.wing&&!c2.corner){c2.x=(+c2.x||0)+k*2500;S.mods.push(c2)}});draw();try{re3()}catch(_){}await W(300);
R.push('projeto grande ('+S.mods.length+' módulos, '+__boxes().length+' caixas): '+(await med()));
return R.join('\n')}catch(e){return 'ERRO '+e.stack}
