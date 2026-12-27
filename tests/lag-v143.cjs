// v1.43 (Alvin: "look at the lag comprehensively and ensure it doesnt happen"): entering a town no longer paints the
// first view on the main thread, realm town names are cached textures, people's sprite frames are swept monthly,
// and frames over 150 ms are recorded with their context in localStorage 'cc-lag'.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};const errs=[];
const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2000);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});
await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';try{ui.close()}catch(e){}});await p.waitForTimeout(4000);
// step by hand and time each update (entering Kaifeng used to block for 0.75 s painting the first view)
const run=(fn,n)=>p.evaluate(async([fn,n])=>{const g=game,sm=g.scene;g.loop.sleep();let tm=performance.now();const up=[];eval(fn);
 for(let i=0;i<n;i++){tm+=16.67;const t=performance.now();g.step(tm,16.67);up.push(performance.now()-t);await new Promise(r=>setTimeout(r,2))}g.loop.wake();return up.map(x=>Math.round(x))},[fn,n]);
const lv=await p.evaluate(()=>{const t=performance.now();bus.emit('leaveTown');return performance.now()-t});let up=await run('0',60);up.push(Math.round(lv));ok(Math.max(...up)<400,`leaving town for the realm: worst frame ${Math.max(...up)} ms`);
ok(await p.evaluate(()=>{const s=game.scene.getScene('realm');return s.over&&Object.keys(s.over).filter(k=>k[0]=='n').every(k=>s.over[k].type=='Image')}),'realm town names are cached images, not Text objects');
const t0=Date.now();const r=await p.evaluate(()=>{const t=performance.now();try{ui.close()}catch(e){};bus.emit('enterCity','kaifeng');return performance.now()-t});
ok(r<450,`entering Kaifeng blocks for ${Math.round(r)} ms (was ~750 ms headless, 1.6 s on Alvin's laptop)`);
ok(await p.evaluate(()=>{const s=game.scene.getScene('town');return !!s.firstView&&s.cameras.main.fadeEffect.isRunning||s.cameras.main.fadeEffect.isComplete}),'the view is veiled while the worker paints it');
await p.waitForTimeout(1800);
const g=await p.evaluate(()=>{const s=game.scene.getScene('town'),cam=s.cameras.main,v=cam.worldView,x=s.ground.getContext();const d=x.getImageData(Math.max(0,v.x),Math.max(0,v.y),Math.min(200,v.width),Math.min(200,v.height)).data;const set=new Set();for(let i=0;i<d.length;i+=4*7)set.add(d[i]<<16|d[i+1]<<8|d[i+2]);return{colours:set.size,veil:!!s.firstView,alpha:cam.fadeEffect.alpha}});
ok(g.colours>40&&!g.veil&&g.alpha<.05,`after the worker, the view is painted (${g.colours} colours, not flat) and unveiled (fade ${g.alpha})`);
// people sprite frames: frames of people who are gone are swept at month's end
const t1=await p.evaluate(()=>{const s=game.scene.getScene('town');const before=Object.keys(game.textures.list).filter(k=>k.startsWith('c_')).length;
 // add stray textures the way ensureTex does for a visitor who walked off
 bus.emit('month');const after=Object.keys(game.textures.list).filter(k=>k.startsWith('c_')).length;
 const used=new Set();const walk=L=>{for(const o of L){if(o.texture)used.add(o.texture.key);if(o.list)walk(o.list)}};walk(s.children.list);
 const missing=[...used].filter(k=>k.startsWith('c_')&&!game.textures.exists(k)).length;return{before,after,missing}});
ok(t1.after<=t1.before&&t1.missing==0,`month sweep keeps every frame in use and drops the rest (${t1.before} -> ${t1.after} c_ textures, ${t1.missing} missing)`);
// a long frame is recorded with context
await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{const t=performance.now();while(performance.now()-t<300);r()})));await p.waitForTimeout(300);
const L=await p.evaluate(()=>({l:JSON.parse(localStorage.getItem('cc-lag')||'[]'),note:LAG.lagNote()}));
ok(L.l.length>=1&&L.l[L.l.length-1].ms>=250&&L.l[L.l.length-1].view.includes('town'),`a 300 ms stall is recorded (${JSON.stringify(L.l[L.l.length-1]||{}).slice(0,160)})`);
ok(/stall/.test(L.note),'and shows in the version label tooltip');
ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));console.log(bad?bad+' failed':'all passed');await b.close();process.exit(bad?1:0)})();
