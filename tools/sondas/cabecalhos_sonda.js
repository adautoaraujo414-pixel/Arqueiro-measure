/* SONDA DE CABEÇALHOS (Adauto 02/12: "cabeçalho com nomes escondidos, não compactados; nomes em cima de nomes atrapalhando o visual").
   Só mede, não muda nada no app. Uso: cole na página do editor e chame __cabSonda('seletor da barra ou do quadro').
   Devolve os rótulos visíveis e os achados:
     sobre     = texto em cima de texto (os retângulos do TEXTO se cruzam em mais de 2 px nos dois sentidos)
     cortado   = o texto não cabe na caixa e some sem reticências nem rolagem (scrollWidth > clientWidth com overflow escondido)
     abreviado = não cabe e termina em reticências (o nome fica escondido)
     coberto   = no centro do texto quem aparece é outro elemento (elementFromPoint)
     fora      = passa da borda da tela
     rolar     = fileira que rola de lado: quais nomes ficam fora da vista e quais ficam cortados na borda
     linhas3   = rótulo ou título em 3 linhas ou mais
     vaza      = o texto passa da borda do próprio botão
     escondido = botão visível que tem nome no HTML, mas o nome está com display:none / tamanho zero */
window.__cabSonda=function(sel){
  var raizes=[].slice.call(document.querySelectorAll(sel)).filter(function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'});
  /* raiz abaixo da dobra: rola a página até ela (só rolagem, nada muda) */
  try{if(raizes[0]){var r0=raizes[0].getBoundingClientRect();if(r0.top>innerHeight-40||r0.bottom<40)raizes[0].scrollIntoView({block:'center'})}}catch(_){}
  var vw=innerWidth,vh=innerHeight,itens=[],ach=[],rolas=[];
  var txtDir=function(e){var t='';[].forEach.call(e.childNodes,function(n){if(n.nodeType===3)t+=n.nodeValue});return t.replace(/\s+/g,' ').trim()};
  var visivel=function(e){for(var p=e;p&&p.nodeType===1;p=p.parentElement){var c=getComputedStyle(p);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)return false;if(p.hidden)return false}var r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  var rTexto=function(e){var rs=[];[].forEach.call(e.childNodes,function(n){if(n.nodeType!==3||!n.nodeValue.trim())return;var g=document.createRange();g.selectNodeContents(n);[].forEach.call(g.getClientRects(),function(r){if(r.width>0.5&&r.height>0.5)rs.push(r)})});if(!rs.length)return null;
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,tops=[];rs.forEach(function(r){x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);x1=Math.max(x1,r.right);y1=Math.max(y1,r.bottom);if(!tops.some(function(t){return Math.abs(t-r.top)<3}))tops.push(r.top)});return {x0:x0,y0:y0,x1:x1,y1:y1,linhas:tops.length}};
  var rolaX=function(e){for(var p=e.parentElement;p&&p!==document.body;p=p.parentElement){var c=getComputedStyle(p);if(/(auto|scroll)/.test(c.overflowX)&&p.scrollWidth>p.clientWidth+1)return p}return null};
  var nome=function(e){return (e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/)[0]:''))};
  raizes.forEach(function(raiz){[raiz].concat([].slice.call(raiz.querySelectorAll('*'))).forEach(function(e){
    if(/^(SCRIPT|STYLE|SVG|PATH|OPTION)$/i.test(e.tagName)||e.closest('svg'))return;var t=txtDir(e);if(!t)return;
    if(!visivel(e)){var b=e.closest('button,[role=button],summary,a,label');if(b&&b!==e&&visivel(b)&&raiz.contains(b))ach.push({tipo:'escondido',texto:t.slice(0,40),onde:nome(b)});return}
    var r=rTexto(e);if(!r)return;itens.push({e:e,t:t,r:r})})});
  /* fora da área visível da tela por rolagem vertical do quadro: não conta (só o que está na tela agora) */
  var naTela=itens.filter(function(i){return i.r.y1>0&&i.r.y0<vh});
  naTela.forEach(function(i){var e=i.e,r=i.r,c=getComputedStyle(e),T=i.t.slice(0,40);
    /* 3+ linhas só conta em rótulo, botão e título (texto corrido de explicação pode quebrar à vontade) */
    if(r.linhas>=3&&i.t.length<=48&&!/\bnote\b/.test(String(e.className||''))&&(e.closest('button,[role=button],label,summary,b,h1,h2,h3,h4,.hb')||e.tagName==='SPAN'))ach.push({tipo:'linhas3',texto:T,onde:nome(e),n:r.linhas});
    /* vaza: o texto passa da borda do próprio botão (overflow visível): encosta ou entra no vizinho */
    var bt=e.closest('button,[role=button],summary,.hb');/* aba/botão feito de div: vale a caixa do pai quando o nome é mais largo que ela */if(!bt&&e.parentElement&&e.parentElement.getBoundingClientRect().width<r.x1-r.x0-1&&getComputedStyle(e).whiteSpace==='nowrap')bt=e.parentElement;if(bt){var br=bt.getBoundingClientRect(),v=Math.max(br.left-r.x0,r.x1-br.right,br.top-r.y0,r.y1-br.bottom);if(v>1)ach.push({tipo:'vaza',texto:T,onde:nome(bt),px:Math.round(v)})}
    /* cortado / abreviado: no próprio elemento ou no pai que esconde */
    for(var p=e,k=0;p&&k<3;p=p.parentElement,k++){var cp=getComputedStyle(p);if(p.scrollWidth>p.clientWidth+1&&/(hidden|clip)/.test(cp.overflowX)){ach.push({tipo:cp.textOverflow==='ellipsis'?'abreviado':'cortado',texto:T,onde:nome(p),falta:p.scrollWidth-p.clientWidth});break}
      if(/(auto|scroll)/.test(cp.overflowX))break}
    /* dentro de uma fileira que rola de lado: mede contra a janela da rolagem, não contra a tela */
    var rp=rolaX(e);
    if(rp){var pr=rp.getBoundingClientRect(),reg=rolas.filter(function(q){return q.p===rp})[0];if(!reg){reg={p:rp,fora:[],borda:[]};rolas.push(reg)}
      if(r.x0>=pr.right-1||r.x1<=pr.left+1)reg.fora.push(T);else if(r.x1>pr.right+1||r.x0<pr.left-1)reg.borda.push(T);return}
    if(r.x1>vw+1||r.x0<-1){ach.push({tipo:'fora',texto:T,onde:nome(e),passa:Math.round(Math.max(r.x1-vw,-r.x0))})}
    else{var cx=(r.x0+r.x1)/2,cy=(r.y0+r.y1)/2;if(cy>0&&cy<vh){var q=document.elementFromPoint(cx,cy);if(q&&q!==e&&!e.contains(q)&&!q.contains(e))ach.push({tipo:'coberto',texto:T,onde:nome(e),por:nome(q)+(txtDir(q)?' "'+txtDir(q).slice(0,24)+'"':'')})}}});
  for(var a=0;a<naTela.length;a++)for(var b=a+1;b<naTela.length;b++){var A=naTela[a],B=naTela[b];if(A.e.contains(B.e)||B.e.contains(A.e))continue;var ix=Math.min(A.r.x1,B.r.x1)-Math.max(A.r.x0,B.r.x0),iy=Math.min(A.r.y1,B.r.y1)-Math.max(A.r.y0,B.r.y0);
    if(ix>2&&iy>2)ach.push({tipo:'sobre',texto:A.t.slice(0,30)+' × '+B.t.slice(0,30),onde:nome(A.e)+' × '+nome(B.e),px:Math.round(ix)+'x'+Math.round(iy)})}
  rolas.forEach(function(q){if(q.fora.length||q.borda.length)ach.push({tipo:'rolar',texto:(q.borda.length?'cortado na borda: '+q.borda.join(', ')+' · ':'')+'fora da vista: '+(q.fora.join(', ')||'nenhum'),onde:nome(q.p),escondidos:q.fora.length,naBorda:q.borda.length})});
  var caixa=raizes.map(function(e){var r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]});
  return {tela:vw+'x'+vh,raizes:raizes.length,caixas:caixa,rotulos:naTela.length,textos:naTela.map(function(i){return i.t.slice(0,28)}),achados:ach};
};
