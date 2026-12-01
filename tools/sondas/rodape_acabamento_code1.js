// Sonda do Code 1 (Playwright) · precisa de tools/sondas/ponte.js ao lado.
// Regra do rodapé de acabamento (Adauto 28/11): node rodape.js URL
const {chromium}=require('playwright');const fs=require('fs');
const [,,URL]=process.argv;const P=fs.readFileSync(__dirname+'/ponte.js','utf8');
const esperado=(ws)=>{let tot=ws.reduce((a,b)=>a+b,0),r=[];while(tot>2700){r.push(2700);tot-=2700}r.push(tot);return r.sort((a,b)=>b-a).join('+')};
const CASOS=[];
for(const w of [600,900])for(const N of [2,3,4])CASOS.push({nome:N+'×'+w,ws:Array(N).fill(w),cond:null,exp:esperado(Array(N).fill(w))});
CASOS.push({nome:'400/600/800',ws:[400,600,800],exp:'1800'});
CASOS.push({nome:'3×600 altura diferente no 2º',ws:[600,600,600],cond:'altura',exp:'separado'});
CASOS.push({nome:'3×600 cor diferente no 2º',ws:[600,600,600],cond:'cor',exp:'separado'});
CASOS.push({nome:'3×600 recuo diferente no 2º',ws:[600,600,600],cond:'recuo',exp:'separado'});
CASOS.push({nome:'3×600 com vão de 300 entre 2º e 3º',ws:[600,600,600],cond:'vao',exp:'1200+600'});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:768}});const out=[];
for(const c of CASOS){const p=await ctx.newPage();await p.addInitScript(P);await p.goto(URL);await p.waitForTimeout(1200);
 out.push(await p.evaluate(async(c)=>{const W=ms=>new Promise(r=>setTimeout(r,ms));window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};Object.keys(PRAVG||{}).forEach(k=>PR[k]=PRAVG[k]);const T=n=>{let r=null;CATS.forEach(k=>(k.it||[]).forEach(q=>{const t=typeof q==='number'?TPL[q]:q;if(!r&&t&&!t.act&&t.n===n)r=t}));return JSON.parse(JSON.stringify(r))};
  loadState(initLimpo());S.env='cozinha';S.W=8000;S.H=2700;S.mods=[];draw();try{histTick()}catch(_){}
  for(let k=0;k<c.ws.length;k++){if(c.cond==='vao'&&k===2){const a=S.mods[1];const t=T('Balcão 2 portas');newTpl(t);const m=S.mods[k];m.w=c.ws[k];m.x=a.x+a.w+300;draw();continue}newTpl(T('Balcão 2 portas'));draw();const m=S.mods[k];S.m=m;S.tab=0;panel();await W(30);const i=[...document.querySelectorAll('#bd input[data-k="w"]')].filter(e=>e.offsetParent)[0];if(i){i.value=String(c.ws[k]);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}await W(60)}
  const m2=S.mods[1];if(c.cond==='altura'){m2.rodMm=(+m2.rodMm||100)+30}if(c.cond==='cor'){m2.rodCor='#222222';m2.cRod='#222222'}if(c.cond==='recuo'){m2.rodRecF=(+m2.rodRecF||0)+40}draw();await W(300);
  const frente=()=>{const g=Object.values(cutGroups().map).filter(G=>G.names.some(n=>/^Rodapé( \(pedestal\))?( ·.*)?$/.test(n)&&!/traseiro|lateral/i.test(n)));return g.map(G=>G.L+'×'+G.qty)};
  const pecasFrente=()=>{const L=[];frente().forEach(s=>{const [l,q]=s.split('×').map(Number);for(let i=0;i<q;i++)L.push(l)});return L.sort((a,b)=>b-a)};
  const bases=Object.values(cutGroups().map).filter(G=>G.names.some(n=>/^Base inferior/.test(n))).reduce((a,G)=>a+G.qty,0);
  const somaW=c.ws.reduce((a,b)=>a+b,0),pf=pecasFrente(),soma=pf.reduce((a,b)=>a+b,0);
  const R={caso:c.nome,esperado:c.exp,rodapeFrente:pf.join('+')||'-',soma,somaW,bases,maior:Math.max(0,...pf)};
  R.ok=(c.exp==='separado'?pf.length>=2:pf.join('+')===c.exp)&&bases===c.ws.length&&pf.every(l=>l<=2700);
  return (R.ok?'OK ':'ERRO ')+JSON.stringify(R)},c));await p.close()}
console.log(out.join('\n'));await b.close()})();
