// Sonda 3 (contorno desenhado). node sonda3.cjs <arvore> <ini> <fim> <saida> [demo]
const {chromium}=require('playwright');const fs=require('fs');const [,,TREE,INI,FIM,OUT,MODE]=process.argv;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1366,height:768}});await p.addInitScript({path:require('path').join(__dirname,'ponte.js')});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file://'+TREE+'/app/src/main/assets/editor.html?lang=pt');await p.waitForFunction(()=>window.initLimpo&&window.CATS,null,{timeout:120000});await p.waitForTimeout(1500);
await p.evaluate(()=>{window.toast=function(){};window.MINI3OFF=1;PR.setupDone=1;var TS=[];CATS.forEach(c=>(c.it||[]).forEach(q=>{var t=typeof q==='number'?TPL[q]:q;if(t&&!t.act&&TS.indexOf(t)<0)TS.push(t)}));window.__TS=TS;
 // extensão DESENHADA (mesma precedência do renderizador: poly > gp > pf > caixa)
 window.__ext=function(b){var e={x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1,z0:b.z0,z1:b.z1},k='caixa';var mm=function(a,i){var v=a.map(q=>q[i]);return [Math.min.apply(null,v),Math.max.apply(null,v)]};
  try{if(b.poly&&b.poly.length){var z=mm(b.poly,0),y=mm(b.poly,1);e.z0=z[0];e.z1=z[1];e.y0=y[0];e.y1=y[1];k='poly'}
  else if(b.gp&&b.gp.a){var A=b.gp.a.concat(b.gp.a.map(q=>[q[0]+b.gp.d[0],q[1]+b.gp.d[1],q[2]+b.gp.d[2]]));var x=mm(A,0),y2=mm(A,1),z2=mm(A,2);e={x0:x[0],x1:x[1],y0:y2[0],y1:y2[1],z0:z2[0],z1:z2[1]};k='gp'}
  else if(b.pf&&b.pf.pts&&b.pf.pts.length){var P=b.pf.pts,a=mm(P,0),c=mm(P,1);if(b.pf.ax==='x'){e.z0=a[0];e.z1=a[1];e.y0=c[0];e.y1=c[1]}else if(b.pf.ax==='y'){e.x0=a[0];e.x1=a[1];e.z0=c[0];e.z1=c[1]}else{e.x0=a[0];e.x1=a[1];e.y0=c[0];e.y1=c[1]}k='pf'+b.pf.ax}}catch(_){}e.k=k;return e};
 var FR=/^(Porta|Frente de gaveta|Frente \(porta tempero\)|Frente com recorte|Frente|Basculante)/,NF=/^Frente\/costa|^Porta de correr|^Frente falsa interna/,CX=/^(Lateral( esquerda| direita)?|Lateral do meio.*|Divisória.*|Base (inferior|superior)|Travessa frontal)$/;
 window.__scan3=function(cfg){draw();__anim();var B=__boxes(),R={mis:[],fr:[],pr:[]};var L=[];
  B.forEach(function(b){if(!b.nm)return;var nm=String(b.nm),i=nm.indexOf(':');if(i<0)return;var e=__ext(b);L.push({b:b,e:e,mi:nm.slice(0,i),n:nm.slice(i+1),pk:b.pk||nm});
   if(e.k!=='caixa'){var d=Math.max(Math.abs(e.x0-b.x0),Math.abs(e.x1-b.x1),Math.abs(e.y0-b.y0),Math.abs(e.y1-b.y1),Math.abs(e.z0-b.z0),Math.abs(e.z1-b.z1));var dz=Math.max(Math.abs(e.z0-b.z0),Math.abs(e.z1-b.z1)),dx=Math.max(Math.abs(e.x0-b.x0),Math.abs(e.x1-b.x1));if(d>0.5)R.mis.push({cfg:cfg,mi:nm.slice(0,i),n:nm.slice(i+1),k:e.k,d:Math.round(d*10)/10,dz:Math.round(dz*10)/10,dx:Math.round(dx*10)/10,pk:b.pk})}});
  // frente pra fora da face (pelo contorno)
  S.mods.forEach(function(m,mi){var Lm=L.filter(q=>q.mi===String(mi)&&!q.b.ft&&!q.b.gola&&!q.b.mt&&!q.b.nol&&!q.b.pxp&&!q.b.ferr&&!q.b.ap);var cx=Lm.filter(q=>CX.test(q.n));if(!cx.length)return;var P=[];try{P=partsOf(m)}catch(_){}
   var fr={};Lm.filter(q=>FR.test(q.n)&&!NF.test(q.n)).forEach(q=>{var k=q.pk+'|'+q.n;var u=fr[k]||(fr[k]={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9,bx:{x0:1e9,x1:-1e9,z0:1e9,z1:-1e9},n:q.n,pk:q.pk,ks:{}});['x','y','z'].forEach(a=>{u[a+'0']=Math.min(u[a+'0'],q.e[a+'0']);u[a+'1']=Math.max(u[a+'1'],q.e[a+'1'])});u.ks[q.e.k]=1});
   Object.values(fr).forEach(function(u){var d={x:u.x1-u.x0,z:u.z1-u.z0,y:u.y1-u.y0};var pp=P.filter(q=>q.pk===u.pk)[0];if(pp&&pp.open)return;var ax=d.x<d.z?'x':'z';if(d.y<d[ax])return;
    var cmin=Math.min.apply(null,cx.map(q=>q.e[ax+'0'])),cmax=Math.max.apply(null,cx.map(q=>q.e[ax+'1']));var dir=((u[ax+'0']+u[ax+'1'])/2)>=(cmin+cmax)/2?1:-1;var face=dir>0?cmax:cmin;var out=dir>0?u[ax+'1']-face:face-u[ax+'0'];var entra=dir>0?face-u[ax+'0']:u[ax+'1']-face;
    R.fr.push({cfg:cfg,mi:mi,pk:u.pk,n:u.n,ax:ax+(dir>0?'+':'-'),out:Math.round(out*10)/10,entra:Math.round(entra*10)/10,esp:(pp&&+pp.mat)||15,ks:Object.keys(u.ks).join('+')})})});
  // interpenetração pelo contorno (peças, inclusive com perfil; ferragem/fita/gola/puxador/eletro fora)
  var Q=L.filter(q=>!q.b.ft&&!q.b.gola&&!q.b.mt&&!q.b.nol&&!q.b.pxp&&!q.b.ferr&&!q.b.ap&&!(q.e.k==='gp'));
  for(var i=0;i<Q.length;i++)for(var j=i+1;j<Q.length;j++){var A=Q[i],C=Q[j];if(A.pk===C.pk&&A.mi===C.mi)continue;var a=A.e,c=C.e;var ox=Math.min(a.x1,c.x1)-Math.max(a.x0,c.x0);if(ox<=.5)continue;var oy=Math.min(a.y1,c.y1)-Math.max(a.y0,c.y0);if(oy<=.5)continue;var oz=Math.min(a.z1,c.z1)-Math.max(a.z0,c.z0);if(oz<=.5)continue;R.pr.push({cfg:cfg,A:A.mi+':'+A.n+'#'+String(A.pk).split('#')[1]+'('+a.k+')',B:C.mi+':'+C.n+'#'+String(C.pk).split('#')[1]+'('+c.k+')',mm:Math.round(Math.min(ox,oy,oz)*10)/10})}
  return R};
 window.__abre=function(){S.mods.forEach(function(m){(m.v||[]).forEach(function(v){if(!v||v.fixa)return;if(v.k==='rt'){v.open=1;return}if(v.k==='door'){v.od={};for(var q=0;q<(v.n||1);q++)v.od[q]=1}else if(v.k==='drawers'||v.k==='tempero'){v.dop={};for(var q2=0;q2<(v.n||1);q2++)v.dop[q2]=Math.max(200,(+m.d||550)-100)}})})};
 window.__fecha=function(){S.mods.forEach(function(m){(m.v||[]).forEach(function(v){if(!v)return;v.od={};v.dop={};v.open=false})})};
 window.__cfgs=[['fundo padrão',null],['fundo sobreposto 3',m=>{m.fundo=true;m.fundoTipo='sobre';m.fundoMm=3}],['fundo sobreposto 6',m=>{m.fundo=true;m.fundoTipo='sobre';m.fundoMm=6}],['sem fundo',m=>{m.fundo=false;m.fundoPia=false}],
  ['parede esquerda',m=>{m.wing='e'}],['parede direita',m=>{m.wing='d'}],['girado 90 (livre)',m=>{m.wing='L';m.rot=90;m.lx=1500;m.lz=1500}],['girado 180 (livre)',m=>{m.wing='L';m.rot=180;m.lx=1500;m.lz=1500}],
  ['movimentado mz +20 nas frentes',m=>{m.po=m.po||{};partsOf(m).forEach(p=>{if(/^(Porta|Frente)/.test(p.name)&&p.pk)m.po[p.pk]=Object.assign({},m.po[p.pk]||{},{v2:1,mz:20})})}]];
});
const res={mis:[],fr:[],pr:[],err:[]};
const run=async(label,setupFn,arg)=>{const r=await p.evaluate(([label,setupFn,arg])=>{var out={mis:[],fr:[],pr:[],e:[]};var set=new Function('arg',setupFn);
  __cfgs.forEach(function(c){[0,1].forEach(function(ab){try{set(arg);if(c[1])S.mods.forEach(m=>c[1](m));if(ab)__abre();else __fecha();var s=__scan3(label+' · '+c[0]+(ab?' · aberto':' · fechado'));out.mis.push(...s.mis);out.fr.push(...s.fr);out.pr.push(...s.pr)}catch(e){out.e.push(label+' '+c[0]+' '+e)}})});return out},[label,setupFn,arg]);
 res.mis.push(...r.mis);res.fr.push(...r.fr);res.pr.push(...r.pr);res.err.push(...r.e)};
if(MODE==='demo'){for(const d of ['demoScene','demoSala','demoCloset','demoLed','demoMat']){await run(d,"loadState(initLimpo());window[arg]()",d);process.stderr.write(d+'\n')}}
else{const N=await p.evaluate(()=>__TS.length);for(let i=+INI;i<Math.min(+FIM,N);i++){const nm=await p.evaluate(i=>__TS[i].n,i);await run(nm,"loadState(initLimpo());S.env='cozinha';S.W=6000;S.H=2700;S.mods=[];S.stones=[];newTpl(JSON.parse(JSON.stringify(__TS[arg])))",i);process.stderr.write(i+'\n')}}
res.pageerr=errs;fs.writeFileSync(OUT,JSON.stringify(res));await b.close()})();
