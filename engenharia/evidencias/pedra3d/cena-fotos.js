const {chromium}=require('playwright');const [,,url,tag]=process.argv;
(async()=>{const b=await chromium.launch();for(const [w,h,dpr] of [[430,932,2],[1366,900,1]]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(url);await p.waitForTimeout(1500);
await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));window.MINI3OFF=1;PR.setupDone=1;demoScene();await W(600);open3D();await W(500);document.getElementById('v3add').click();await W(300);const c=document.querySelector('#crp3 [data-crpgo="pedras"]');if(c)c.click();await W(300)});
await p.screenshot({path:`${process.env.OUT}/${tag}_painel_${w}.png`});
await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));try{document.querySelector('#crp3 [data-cx]').click()}catch(e){}await W(200);window.__itOpen({k:'st',id:S.stones[0].id});await W(400);const e=document.getElementById('it4');if(e)e.scrollTop=e.scrollHeight});
await p.screenshot({path:`${process.env.OUT}/${tag}_quadro_${w}.png`});await p.close()}await b.close()})();
