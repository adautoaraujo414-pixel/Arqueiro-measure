(async function(){window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};var TL=[];window.toast=function(t){TL.push(String(t))};var o={};
var can=function(x){return JSON.stringify(x,function(k,v){return v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce(function(a,y){a[y]=v[y];return a},{}):v})};
var semSel=function(x){x=JSON.parse(can(x));delete x.m;delete x.mi;return x};
/* projeto "antigo" comum (sem os casos A2-A4) e um com os casos */
loadState(initLimpo());demoScene();await W(500);var A=JSON.parse(JSON.stringify(snapState()));
await __mkCena('L');var B=JSON.parse(JSON.stringify(snapState()));
var pA={id:'bkA',client:{nome:'Cliente A'},titulo:'Cozinha',current:A,original:JSON.parse(JSON.stringify(A)),updated:1700000000000};
var pB={id:'bkB',client:{nome:'Cliente B'},titulo:'L',current:B,original:JSON.parse(JSON.stringify(B)),updated:1700000000000};
/* no app já existe o A (igual); o B não está */
var lib=pLoadAll().filter(function(q){return q.id!=='bkA'&&q.id!=='bkB'});lib.push(JSON.parse(JSON.stringify(pA)));pSaveAll(lib);await W(2600);var LIB0=can(pLoadAll());
var txt=JSON.stringify([pA,pB]);var file=new File([txt],'backup_antigo.json',{type:'application/json'});
var b=document.createElement('button');b.dataset.pbk='1';document.body.appendChild(b);var ck=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){};b.click();HTMLInputElement.prototype.click=ck;b.remove();
var inp=document.getElementById('pbkf');var dt=new DataTransfer();dt.items.add(file);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));await W(500);
var M=document.getElementById('pbkb');o.lista=M?M.textContent.replace(/\s+/g,' ').slice(0,260):'sem lista';
var dd=function(a,b,p,out){if(out.length>10)return;if(JSON.stringify(a)===JSON.stringify(b))return;if(typeof a!=='object'||typeof b!=='object'||!a||!b){out.push(p+'='+JSON.stringify(a===undefined?'∅':a).slice(0,50)+'→'+JSON.stringify(b===undefined?'∅':b).slice(0,50));return}var ks={};Object.keys(a).forEach(function(k){ks[k]=1});Object.keys(b).forEach(function(k){ks[k]=1});Object.keys(ks).forEach(function(k){dd(a[k],b[k],p+'.'+k,out)})};
var x1=[];dd(JSON.parse(LIB0),JSON.parse(can(pLoadAll())),'lib',x1);o.ler_o_backup_mudou_o_app=x1;
o.arquivo_do_backup_igual=(await file.text())===txt;
/* recuperar os dois */
[].slice.call(document.querySelectorAll('#pbkb [data-pbkr]')).forEach(function(x){});var n=document.querySelectorAll('#pbkb [data-pbkr]').length;for(var i=0;i<n;i++){var bt=document.querySelector('#pbkb [data-pbkr]');if(bt){bt.click();await W(150)}}
var L=pLoadAll();var orig=L.filter(function(q){return q.id==='bkA'})[0];o.original_no_app_igual=can(orig.current)===can(pA.current);
var cop=L.filter(function(q){return /recuperado do backup/.test(q.titulo||'')});o.copias=cop.length;o.copias_iguais_ao_backup=cop.map(function(c){var src=/Cliente A/.test(c.client.nome)?pA:pB;return can(c.current)===can(src.current)});
/* abrir cada cópia: o projeto aberto e o salvo continuam iguais ao do backup? */
o.abrir_copia=[];for(var k=0;k<cop.length;k++){var c=cop[k],src=/Cliente A/.test(c.client.nome)?pA:pB;arqueOpenClient(c.id);draw();await W(400);saveNow();await W(100);var c2=pLoadAll().filter(function(q){return q.id===c.id})[0];var x2=[];dd(semSel(src.current),semSel(snapState()),'',x2);o.abrir_copia.push(x2);o.abrir_copia.push(c.client.nome+': aberto igual '+(can(semSel(snapState()))===can(semSel(src.current)))+' · salvo igual '+(can(semSel(c2.current))===can(semSel(src.current))))}
o.erros=__errs.length;return JSON.stringify(o,null,1)})()
