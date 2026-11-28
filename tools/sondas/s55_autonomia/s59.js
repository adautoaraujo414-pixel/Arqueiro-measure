(async function(){window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};window.toast=function(){};var o={};
loadState(initLimpo());demoScene();await W(500);draw();
/* chapa: projeto salvo com outra chapa (de outro aparelho) */
var st=JSON.parse(JSON.stringify(snapState()));st.rs=st.rs||{};st.rs.sheetW=1830;st.rs.sheetH=2440;st.rs.kerf=3;o.chapa_ajustes=[PR.sheetW,PR.sheetH,PR.kerf];loadState(JSON.parse(JSON.stringify(st)));o.chapa_logo_ao_abrir=[S.rs.sheetW,S.rs.sheetH,S.rs.kerf];draw();o.chapa_depois_do_draw=[S.rs.sheetW,S.rs.sheetH,S.rs.kerf];
/* geladeira presa na caixa e fora do meio */
var g=S.mods.filter(function(m){return m._gel})[0];o.tem_caixa_de_geladeira=!!g;
if(g){var s2=JSON.parse(JSON.stringify(snapState()));var gi=S.mods.indexOf(g);var f=s2.fr.filter(function(q){return q.id===s2.mods[gi]._gel})[0];f.x+=120;var gx=f.x;loadState(s2);draw();var f2=S.fr.filter(function(q){return q.id===S.mods[gi]._gel})[0];o.geladeira={gravado_x:gx,depois_de_abrir_x:f2.x}}
return JSON.stringify(o)})()
