(async function(){var W=function(t){return new Promise(function(r){setTimeout(r,t)})};window.MINI3OFF=1;PR.setupDone=1;window.toast=function(){};var o={};
var H_=function(t){var h=0;for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return h};
for(const cena of ['demoSala','demoScene']){loadState(initLimpo());window[cena]();await W(500);draw();
 var rp=(S.rp||[]).map(function(a){return (a.liso?'liso':'ripa')+' '+Math.round(a.w)+'×'+Math.round(a.h)});
 var b=document.getElementById('cutb');if(b){b.click();await W(1500)}var cm=document.getElementById('cutm');var txt=cm?cm.textContent:'';var x=document.getElementById('cutx');if(x)x.click();await W(100);
 var rip=(txt.match(/cada chapa de [^·]*·[^·]*/g)||[]).slice(0,3);var lin=(txt.match(/Ripa \d+ mm[^R]{0,80}/g)||[]).slice(0,4);
 var sp=null;try{window.CUTFAST=1;var P=sheetPlan(1);sp=P.groups.map(function(g){return g.colN+':'+g.sheets.length}).join(' ')}catch(e){sp='erro '+e}finally{window.CUTFAST=0}
 o[cena]={rp:rp,rpUse:typeof rpUse==='function'?JSON.stringify(rpUse()):'-',rsProjeto:JSON.stringify(S.rs),ripado:rip,linhas:lin,plano:sp,hashLista:H_(txt)}}
o.PR=[PR.sheetW,PR.sheetH,PR.kerf];return JSON.stringify(o,null,1)})()
