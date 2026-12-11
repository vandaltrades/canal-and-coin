// v1.13: walk the realm toward Kaifeng and report frame times, long tasks and where the time goes (map tile uploads should be small)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
const U='http://localhost:4173/';
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1800);
await p.evaluate(p=>document.querySelector('[data-path="'+p+'"]').click(),process.argv[2]||'wu');await p.waitForTimeout(2500);
if(+process.argv[3])await p.evaluate(n=>{for(let i=0;i<n;i++){try{MT()}catch(e){}}},+process.argv[3]);
await p.evaluate(()=>{ui.close&&ui.close();bus.emit('leaveTown')});await p.waitForTimeout(3000);
await p.evaluate(()=>{ui.close&&ui.close();ui.speed=1;const kf=TOWNS.find(t=>t.id=='kaifeng');const path=RM.realmPath([S.hero.rx,S.hero.ry],kf.gate||[kf.x,kf.y+2]);RM.hero.path=path;RM.hero.k=0;const sc=game.scene.scenes.find(s=>s.heroC&&s.sys.isActive());sc.cameras.main.startFollow(sc.heroC,true,.12,.12);
 window.__f=[];let last=performance.now();const raf=t=>{__f.push(t-last);last=t;requestAnimationFrame(raf)};requestAnimationFrame(raf);window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(Math.round(e.duration)))).observe({type:'longtask'})});
const cdp=await p.context().newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:250});await cdp.send('Profiler.start');
for(let i=0;i<5;i++){await p.waitForTimeout(4000);await p.evaluate(()=>ui.close&&ui.close());}
const {profile}=await cdp.send('Profiler.stop');
const tot={};const byId={};profile.nodes.forEach(n=>byId[n.id]=n);const par={};profile.nodes.forEach(n=>(n.children||[]).forEach(c=>par[c]=n.id));
const dt=profile.timeDeltas;profile.samples.forEach((s,i)=>{const seen=new Set();let id=s;while(id!=null){const n=byId[id];const k=n.callFrame.functionName+' '+n.callFrame.url.split('/').pop()+':'+n.callFrame.lineNumber+':'+n.callFrame.columnNumber;if(!seen.has(k)){seen.add(k);tot[k]=(tot[k]||0)+(dt[i]||0)}id=par[id]}});
const st=await p.evaluate(()=>{const f=__f.slice(5).sort((a,b)=>a-b);return {n:f.length,med:f[f.length>>1].toFixed(0),p95:f[Math.floor(f.length*.95)].toFixed(0),max:f[f.length-1].toFixed(0),lt:__lt.join(','),path:RM.hero.path.length,date:S.y+'/'+S.m,objs:game.scene.scenes.map(s=>s.sys.settings.key+':'+s.children.length).join(' ')}});
console.log(st);
console.log(Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(2,40).map(([k,v])=>(v/1000).toFixed(0)+'ms '+k).join('\n'));console.log('errs',errs);await b.close()})();
