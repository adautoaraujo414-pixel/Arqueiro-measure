(async function(){
window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};window.toast=function(){};
(0,eval)(window.__TRSRC);
var can=function(o){return JSON.stringify(o,function(k,v){return v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce(function(a,x){a[x]=v[x];return a},{}):v})};
var semSel=function(o){delete o.m;delete o.mi;return o};
var snap=function(){var w=(typeof wvCur==='function')?wvCur():null;if(w)__wvCanon();try{return semSel(JSON.parse(can(snapState())))}finally{if(w)__wvTo(w)}};
var diff=function(a,b,p,out){if(out.length>8)return;if(JSON.stringify(a)===JSON.stringify(b))return;if(typeof a!=='object'||typeof b!=='object'||a===null||b===null){out.push(p+'='+JSON.stringify(a===undefined?'∅':a).slice(0,40)+'→'+JSON.stringify(b===undefined?'∅':b).slice(0,40));return}var ks={};Object.keys(a).forEach(function(k){ks[k]=1});Object.keys(b).forEach(function(k){ks[k]=1});Object.keys(ks).forEach(function(k){diff(a[k],b[k],p+'.'+k,out)})};
var out={},e0=__errs.length;
var cenas={demoScene:async function(){loadState(initLimpo());demoScene();await W(500)},'cena L':async function(){await __mkCena('L')},'cena C':async function(){await __mkCena('C')}};
for(const cn of Object.keys(cenas)){await cenas[cn]();draw();await W(200);var J=JSON.stringify(snap());var PR0=JSON.stringify(PR);
 stdOpen();await W(300);var els=[].slice.call(document.querySelectorAll('#stdbody input, #stdbody select')).filter(function(e){return e.type!=='file'&&e.type!=='hidden'});var N=els.length;$('stdm').hidden=true;
 var R=out[cn]={campos:N,mudou:[]};
 for(var i=0;i<N;i++){var st0=JSON.parse(J);loadState(JSON.parse(J));draw();await W(30);
  stdOpen();await W(120);var e=[].slice.call(document.querySelectorAll('#stdbody input, #stdbody select')).filter(function(e){return e.type!=='file'&&e.type!=='hidden'})[i];if(!e){$('stdm').hidden=true;continue}
  var nome=(e.dataset&&Object.keys(e.dataset).map(function(k){return k+'='+e.dataset[k]}).join(','))||e.name||e.id||('#'+i),antes=e.type==='checkbox'?e.checked:e.value;
  try{if(e.type==='checkbox'){e.click()}else if(e.tagName==='SELECT'){if(e.options.length<2){$('stdm').hidden=true;continue}e.selectedIndex=(e.selectedIndex+1)%e.options.length;e.dispatchEvent(new Event('change',{bubbles:true}))}else if(e.type==='number'||/^\d+([.,]\d+)?$/.test(e.value)){e.value=String((+String(e.value).replace(',','.')||0)+5);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}else{$('stdm').hidden=true;continue}
   await W(80);TR.log={};hookAll();TR.on=true;if(!$('stdm').hidden)stdSave();await W(150);draw();await W(60);TR.on=false}catch(err){R.mudou.push(nome+' ERRO '+String(err).slice(0,80));continue}
  var d=[];diff(JSON.parse(J),snap(),'',d);d=d.filter(function(x){return !/wing="∅"→0/.test(x)});
  if(d.length)R.mudou.push({campo:nome,de:String(antes).slice(0,20),dif:d.slice(0,6),quem:Object.keys(TR.log).slice(0,4)});
  try{var p0=JSON.parse(PR0);Object.keys(PR).forEach(function(k){delete PR[k]});Object.assign(PR,p0);prSave()}catch(_){}
 }
}
out.erros_js=__errs.slice(e0).slice(0,6).map(function(e){return String(e.m||e.msg||e).slice(0,140)});
return JSON.stringify(out,null,1)})()
