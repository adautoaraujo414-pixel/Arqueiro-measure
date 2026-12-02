// Sonda independente de interpenetração 3D (Code 2) — só leitura. Uso: node sonda.cjs <ini> <fim> <saida.json>
const {chromium}=require('playwright');const fs=require('fs');
const [,,INI,FIM,OUT]=process.argv;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1366,height:768}});await p.addInitScript({path:require('path').join(__dirname,'ponte.js')});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file://'+(process.env.TREE||process.cwd())+'/app/src/main/assets/editor.html?lang=pt');await p.waitForFunction(()=>window.initLimpo&&window.CATS,null,{timeout:120000});await p.waitForTimeout(1500);
await p.evaluate(()=>{window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};
 var TS=[];CATS.forEach(c=>(c.it||[]).forEach(q=>{var t=typeof q==='number'?TPL[q]:q;if(t&&!t.act&&TS.indexOf(t)<0)TS.push(t)}));window.__TS=TS;
 window.__TOL=0.5;
 window.__tampUI=function(){var ok=0,no=0;S.mods.slice().forEach(function(m){['tl','tr','tb'].concat(m.sup?['tt']:[]).forEach(function(k){if(m[k])return;S.m=m;var el=document.createElement('input');el.type='checkbox';el.dataset.c=k;document.body.appendChild(el);try{el.click()}catch(_){}el.remove();if(m[k])ok++;else no++})});draw();window.__TPOK=[ok,no]};
 window.__abre=function(){S.mods.forEach(function(m){(m.v||[]).forEach(function(v,vi){if(!v||v.fixa)return;if(v.k==='rt'){v.open=1;return}if(v.k==='door'){v.od={};for(var q=0;q<(v.n||1);q++)v.od[q]=1}else if(v.k==='drawers'||v.k==='tempero'){v.dop={};for(var q2=0;q2<(v.n||1);q2++)v.dop[q2]=Math.max(200,(+m.d||550)-100)}});try{abreResto(m)}catch(_){}})};
 window.__fecha=function(){S.mods.forEach(function(m){(m.v||[]).forEach(function(v){if(!v)return;v.od={};v.dop={};v.open=false})})};
 window.__scan=function(cfg){draw();__anim();var B=__boxes(),mods=S.mods;var L=[],hw=0;
  var H=[];B.forEach(function(b){if(b.pf||b.ferr){hw++;var nh=String(b.nm);H.push({b:b,mi:nh.indexOf(':')>0?nh.split(':')[0]:'-',n:nh+(b.pf?' [pf]':' [ferr]'),pk:(b.pk||nh)+(b.pf?' [pf]':' [ferr]')});return}var nm=b.ap?('-:eletro '+(b.mid||'aparelho')):String(b.nm);var dims=[b.x1-b.x0,b.y1-b.y0,b.z1-b.z0].sort((a,c)=>a-c);var obl=!!(b.gp&&dims[0]>25);L.push({nmP:String(b.nm).split(':').slice(1).join(':'),b:b,mi:nm.indexOf(':')>0?nm.split(':')[0]:'-',n:nm+(b.ft?' (fita)':''),pk:b.pk||nm,obl:obl,ft:!!b.ft})});
  var R=[];for(var i=0;i<L.length;i++)for(var j=i+1;j<L.length;j++){var A=L[i],C=L[j];if(A.pk===C.pk&&A.mi===C.mi)continue;var a=A.b,c=C.b;var ox=Math.min(a.x1,c.x1)-Math.max(a.x0,c.x0);if(ox<=__TOL)continue;var oy=Math.min(a.y1,c.y1)-Math.max(a.y0,c.y0);if(oy<=__TOL)continue;var oz=Math.min(a.z1,c.z1)-Math.max(a.z0,c.z0);if(oz<=__TOL)continue;
   var mm=Math.min(ox,oy,oz);R.push({cfg:cfg,miA:A.mi,miB:C.mi,A:A.pk,B:C.pk,nA:A.n,nB:C.n,mm:Math.round(mm*10)/10,ov:[ox,oy,oz].map(v=>Math.round(v*10)/10),obl:A.obl||C.obl})}
  for(var i2=0;i2<H.length;i2++)for(var j2=0;j2<L.length;j2++){var A2=H[i2],C2=L[j2];if(A2.mi===C2.mi)continue;var a2=A2.b,c2=C2.b;var px=Math.min(a2.x1,c2.x1)-Math.max(a2.x0,c2.x0);if(px<=__TOL)continue;var py=Math.min(a2.y1,c2.y1)-Math.max(a2.y0,c2.y0);if(py<=__TOL)continue;var pz=Math.min(a2.z1,c2.z1)-Math.max(a2.z0,c2.z0);if(pz<=__TOL)continue;R.push({cfg:cfg,hw:1,miA:A2.mi,miB:C2.mi,A:A2.pk,B:C2.pk,nA:A2.n,nB:C2.n,mm:Math.round(Math.min(px,py,pz)*10)/10,ov:[px,py,pz].map(v=>Math.round(v*10)/10)})}
  // peça 3D maior que a de partsOf
  var G=[];mods.forEach(function(m,mi){var P;try{P=partsOf(m)}catch(_){return}var U={};L.forEach(function(q){if(q.mi!==String(mi)||q.obl||q.ft||q.b.gola||q.b.mt||q.b.nol||q.b.pxp)return;if(String(q.b.nm).split(':').slice(1).join(':')!==q.nmP)return;var u=U[q.pk+'|'+q.nmP]||(U[q.pk+'|'+q.nmP]={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9});var bb=q.b;u.x0=Math.min(u.x0,bb.x0);u.x1=Math.max(u.x1,bb.x1);u.y0=Math.min(u.y0,bb.y0);u.y1=Math.max(u.y1,bb.y1);u.z0=Math.min(u.z0,bb.z0);u.z1=Math.max(u.z1,bb.z1)});
   P.forEach(function(pp){var u=U[pp.pk+'|'+pp.name];if(!u||!(pp.cl>0)||!(pp.cw>0))return;var D=[u.x1-u.x0,u.y1-u.y0,u.z1-u.z0].sort((a,c)=>a-c),E=[+pp.cl,+pp.cw].sort((a,c)=>a-c);var e1=D[2]-E[1],e0=D[1]-E[0];if(e1>__TOL||e0>__TOL)G.push({cfg:cfg,mi:String(mi),mod:cfg.split(' · ')[0],pk:pp.pk,d3:D.map(v=>Math.round(v*10)/10),cut:E,exc:Math.round(Math.max(e1,e0)*10)/10})})});
  return {R:R,G:G,nb:L.length,hw:hw}};
});
const res={pares:[],maior:[],cfgs:[],err:[]};
const N=await p.evaluate(()=>__TS.length);const fim=Math.min(+FIM,N);
for(let i=+INI;i<fim;i++){
 const r=await p.evaluate((i)=>{var out={R:[],G:[],cf:[],e:[]};var t=__TS[i];var mods=function(){return S.mods.map(m=>m.n||'')};
  var monta=function(list,ex){loadState(initLimpo());S.env='cozinha';S.W=6000;S.H=2700;S.mods=[];S.stones=[];list.forEach(function(tt){newTpl(JSON.parse(JSON.stringify(tt)))});if(ex)ex();draw()};
  var cfgs=[['fechado',null],['tamp',function(){window.__tampUI()}],['gola-h',function(){S.mods.forEach(m=>(m.v||[]).forEach(v=>{if(v&&(v.k==='door'||v.k==='drawers'))v.px='g'}))}],['gola-v',function(){S.mods.forEach(m=>(m.v||[]).forEach(v=>{if(v&&v.k==='door')v.px='gv'}))}],['pedra',function(){S.mods.forEach(m=>{if(!m.sup&&(+m.h||0)<1200){try{addStone()}catch(_){}var st=S.stones[S.stones.length-1];if(st){st.x=m.x-20;st.w=m.w+40}}})}]];
  var tn=t.n||('#'+i);var vz=__TS[i+1];
  cfgs.forEach(function(c){[0,1].forEach(function(ab){[0,1].forEach(function(aq){try{monta([t],c[1]);if(ab)__abre();else __fecha();if(aq){try{aqSet(1)}catch(e){out.e.push('aq '+e)}}var s=__scan(tn+' · '+c[0]+(ab?' · aberto':' · fechado')+(aq?' · realista':''));if(aq)try{aqSet(0)}catch(_){}
    out.R=out.R.concat(s.R);out.G=out.G.concat(s.G);out.cf.push([c[0],ab,aq,s.nb,s.hw,c[0]==='tamp'?window.__TPOK:null])}catch(e){out.e.push(tn+' '+c[0]+' '+e)}})})});
  // vizinho: este + o próximo do catálogo, lado a lado (newTpl encosta)
  if(vz)[0,1].forEach(function(ab){try{monta([t,vz]);if(ab)__abre();else __fecha();var s=__scan(tn+' + '+(vz.n||'')+' · vizinhos'+(ab?' · aberto':' · fechado'));out.R=out.R.concat(s.R.filter(q=>q.miA!==q.miB));out.cf.push(['viz',ab,0,s.nb,s.hw,S.mods.map(m=>[m.x,m.w,m.b,m.h,!!m.sup])])}catch(e){out.e.push(tn+' viz '+e)}});
  out.t=tn;return out},i);
 res.pares.push(...r.R);res.maior.push(...r.G);res.cfgs.push([i,r.t,r.cf]);res.err.push(...r.e);
 process.stderr.write(i+' '+r.t+' pares='+r.R.length+' maior='+r.G.length+' err='+r.e.length+'\n');
}
res.pageerr=errs;fs.writeFileSync(OUT,JSON.stringify(res));await b.close()})();
