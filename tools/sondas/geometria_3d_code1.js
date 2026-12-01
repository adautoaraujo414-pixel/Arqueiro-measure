// Geometria 3D (Code 1, auditoria final 29/11): node geo.js URL [paredes]
// 1) interpenetração > 1 mm entre corpos de peças diferentes; 2) régua/tira/engrosso dentro do vão interno; 3) peça do corte sem caixa no 3D / caixa sem peça
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const P=fs.readFileSync(__dirname+'/ponte.js','utf8');
const walls=(process.argv[3]||'f,e,d').split(',');const out={modelos:0,inter:{},regua:{},falta3D:{},sobra3D:{},ex:{}};
const p=await b.newPage({viewport:{width:1366,height:768}});await p.addInitScript(P);await p.goto(process.argv[2]);await p.waitForTimeout(1500);
const L=await p.evaluate(()=>{const L=[];CATS.forEach(k=>(k.it||[]).forEach(q=>{const t=typeof q==='number'?TPL[q]:q;if(t&&!t.act&&t.n)L.push(t.n)}));return [...new Set(L)]});
for(let i0=0;i0<L.length;i0+=12){const lote=L.slice(i0,i0+12);
 const r=await p.evaluate(async([lote,walls])=>{window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};
  const T=n=>{let r=null;CATS.forEach(k=>(k.it||[]).forEach(q=>{const t=typeof q==='number'?TPL[q]:q;if(!r&&t&&!t.act&&t.n===n)r=t}));return r&&JSON.parse(JSON.stringify(r))};
  const HW=/Dobradi|Corredi|Puxador|Pist|Cabideiro|LED|Decora|Vão da torre|Nicho|Corte do|lado do canto|Fecho|Pé |Pés|Rodízio|Articulador|Perfil|Cava|Suporte|Trilho|Roldana|Gancho|Tubo|Varão|Sapata|Regulador/i;
  const res=[];
  for(const nome of lote)for(const w of walls){const t=T(nome);if(!t)continue;loadState(initLimpo());S.env='cozinha';S.W=5000;S.mods=[];draw();try{newTpl(t)}catch(_){continue}const m=S.mods[0];if(!m)continue;if(w!=='f')m.wing=w;draw();
   try{__build()}catch(e){res.push({nome,w,erro:e.message});continue}
   const bx=__boxes().filter(q=>String(q.nm).indexOf('0:')===0&&q.pk&&!q.ft);
   const G={};bx.forEach(q=>{const v=Math.max(0,q.x1-q.x0)*Math.max(0,q.y1-q.y0)*Math.max(0,q.z1-q.z0);(G[q.pk]=G[q.pk]||[]).push({q,v})});
   const corpo={};Object.keys(G).forEach(pk=>{if(HW.test(pk))return;const mx=Math.max(...G[pk].map(o=>o.v));corpo[pk]=G[pk].filter(o=>o.v>=mx*0.05&&o.v>0).map(o=>o.q)});
   const pks=Object.keys(corpo),inter=[];
   for(let a=0;a<pks.length;a++)for(let c=a+1;c<pks.length;c++){let pior=null;corpo[pks[a]].forEach(A=>corpo[pks[c]].forEach(B=>{const o=[Math.min(A.x1,B.x1)-Math.max(A.x0,B.x0),Math.min(A.y1,B.y1)-Math.max(A.y0,B.y0),Math.min(A.z1,B.z1)-Math.max(A.z0,B.z0)];if(o[0]>1&&o[1]>1&&o[2]>1){const vol=o[0]*o[1]*o[2];if(!pior||vol>pior.vol)pior={vol,o:o.map(x=>Math.round(x*10)/10)}}}));
    if(pior)inter.push(pks[a].replace(/#\d+/,'')+' × '+pks[c].replace(/#\d+/,'')+' ('+pior.o.join('×')+')')}
   // vão interno (parede do fundo): entre as laterais, acima da base, abaixo do tampo/travessa, à frente do fundo
   const regua=[];if(w==='f'){const g=n=>Object.keys(corpo).filter(k=>n.test(k)).flatMap(k=>corpo[k]);const le=g(/^Lateral esquerda#/),ld=g(/^Lateral direita#/),ba=g(/^Base inferior#|^Base#/),fu=g(/^Fundo#/);
    if(le.length&&ld.length){const X0=Math.max(...le.map(q=>q.x1)),X1=Math.min(...ld.map(q=>q.x0)),Y0=ba.length?Math.max(...ba.map(q=>q.y1)):Math.min(...le.map(q=>q.y0)),Y1=Math.max(...le.map(q=>q.y1)),Z0=fu.length?Math.max(...fu.map(q=>q.z1)):Math.min(...le.map(q=>q.z0)),Z1=Math.max(...le.map(q=>q.z1));
     Object.keys(corpo).filter(k=>/R[ée]gua|engrosso|[Tt]ira/.test(k)).forEach(k=>corpo[k].forEach(q=>{const o=[Math.min(q.x1,X1)-Math.max(q.x0,X0),Math.min(q.y1,Y1)-Math.max(q.y0,Y0),Math.min(q.z1,Z1)-Math.max(q.z0,Z0)];if(o[0]>1&&o[1]>1&&o[2]>1)regua.push(k.replace(/#\d+/,'')+' entra '+o.map(x=>Math.round(x)).join('×')+' no vão')}))}}
   // corte × 3D
   const cut=new Set();const CG=cutGroups();CG.ord.forEach(k=>(CG.map[k].src||[]).flat().forEach(s=>{if(s&&s.mi===0&&s.pk)cut.add(s.pk)}));
   const tem=new Set(bx.map(q=>q.pk));const falta=[...cut].filter(k=>!tem.has(k)&&!HW.test(k));
   res.push({nome,w,inter,regua,falta})}
  return res},[lote,walls]);
 r.forEach(x=>{out.modelos++;if(x.erro){out.ex[x.nome+'/'+x.w]='erro '+x.erro;return}
  x.inter.forEach(s=>{const k=s.replace(/\(.*\)/,'').trim();out.inter[k]=(out.inter[k]||0)+1;if(!out.ex['I:'+k])out.ex['I:'+k]=x.nome+'/'+x.w+': '+s});
  x.regua.forEach(s=>{const k=s.split(' entra')[0];out.regua[k]=(out.regua[k]||0)+1;if(!out.ex['R:'+k])out.ex['R:'+k]=x.nome+'/'+x.w+': '+s});
  x.falta.forEach(s=>{const k=s.replace(/#\d+/,'');out.falta3D[k]=(out.falta3D[k]||0)+1;if(!out.ex['F:'+k])out.ex['F:'+k]=x.nome+'/'+x.w})})}
console.log(JSON.stringify(out,null,1));await b.close()})();
