// v1.28 (Alvin: "still significant lag on the travel realm and inside town", then "got a black screen while playing"):
// realm map chunks are painted by a worker, so neither the town (which pre-paints the realm) nor the realm map has
// long frames; the water layer only covers the view; a lost WebGL context saves and reloads instead of staying black.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};const errs=[];
const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2000);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});
await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';try{ui.close()}catch(e){}});
for(let i=0;i<30;i++){await p.waitForTimeout(500);if(await p.evaluate(()=>{const s=game.scene.getScene('town');return !s.paintQ&&!s.wq}))break}
// step the game by hand and time each frame's update (the realm pre-paint used to cost 12-100 ms every third frame)
const steps=n=>p.evaluate(async n=>{const g=game,sm=g.scene,oU=sm.update;const up=[];sm.update=function(a,b){const t=performance.now();oU.call(this,a,b);up.push(performance.now()-t)};g.loop.sleep();
 let tm=performance.now();for(let i=0;i<n;i++){tm+=16.67;g.step(tm,16.67);if(i%10==9)await new Promise(r=>setTimeout(r,0))}sm.update=oU;g.loop.wake();up.sort((a,b)=>a-b);return{p90:up[Math.floor(up.length*.9)],max:up[up.length-1],over:up.filter(d=>d>15).length}},n);
await p.evaluate(()=>{ui.speed=1});let r=await steps(300);ok(r.over<=3,`town frames stay short while the realm is pre-painted (${r.over} over 15 ms, p90 ${r.p90.toFixed(1)} ms)`);
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(3000);
await p.evaluate(()=>{try{ui.close()}catch(e){};const kf=TOWNS.find(t=>t.id=='kaifeng');RM.travelTo(kf.x,kf.y+1,'town',kf.n);ui.speed=1});
r=await steps(300);ok(r.over<=3,`realm frames stay short while travelling (${r.over} over 15 ms, p90 ${r.p90.toFixed(1)} ms)`);
const w=await p.evaluate(()=>{const s=game.scene.getScene('realm');const v=s.cameras.main.worldView;return{ww:s.waterL.width,wh:s.waterL.height,vw:v.width,vh:v.height,cov:s.waterL.x<=v.x&&s.waterL.y<=v.y&&s.waterL.x+s.waterL.width>=v.right&&s.waterL.y+s.waterL.height>=v.bottom}});
ok(w.ww<3200&&w.wh<2624&&w.cov,`water layer covers the view only (${w.ww}x${w.wh} for a ${Math.round(w.vw)}x${Math.round(w.vh)} view)`);
// realm ground painted near the hero (worker output pasted)
const px=await p.evaluate(()=>{const s=game.scene.getScene('realm'),cam=s.cameras.main;const t=s.textures.get('rg_'+Math.floor(S.hero.rx*32/512)+'_'+Math.floor(S.hero.ry*32/512)).getSourceImage();const g=t.getContext('2d');let n=0;for(let k=0;k<40;k++){const d=g.getImageData((k*97)%t.width,(k*61)%t.height,1,1).data;if(d[3]>0)n++}return n});
ok(px>=30,`realm ground around the hero is painted (${px}/40 samples)`);
await p.evaluate(()=>{S.coin=4321;game.renderer.gl.getExtension('WEBGL_lose_context').loseContext()});await p.waitForTimeout(600);
ok(await p.evaluate(()=>document.body.innerText.includes('graphics card reset')),'a lost graphics context explains itself');
await p.waitForTimeout(4000);const a=await p.evaluate(()=>({coin:JSON.parse(localStorage.getItem('canalcoin-v2')||'{}').coin,loss:!!localStorage.getItem('cc-glloss'),title:!!document.querySelector('[data-path]')}));
ok(a.coin==4321&&a.loss&&a.title,`and reloads with the game saved (coin ${a.coin})`);
ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));console.log(bad?bad+' failed':'all passed');await b.close();process.exit(bad?1:0)})();
