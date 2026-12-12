// v1.17 (Alvin: reloading inside Mingzhou at 11 am put the party back on the road south of it at 4 am):
// a plain page reload, with no manual save, must come back at the same place and hour, on the road, at a town and inside a city.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>ui.close());
const snap=()=>p.evaluate(()=>{ui.speed=0;ui.refresh();return{mode:S.hero.mode,v:S.visiting||null,rx:S.hero.rx,ry:S.hero.ry,x:S.hero.x,y:S.hero.y,dayT:Math.round(S.dayT||0),m:S.m,mt:Math.round(S.mt||0),coin:Math.round(S.coin),goal:RM.hero.goal&&RM.hero.goal.n,time:document.getElementById('htime').innerText.split('\n')[0]}});
const reload=async()=>{await p.waitForTimeout(300);await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>{const c=document.querySelector('[data-continue]');if(c)c.click()});await p.waitForTimeout(2500)};
// 1. in the home town, after the clock has run a while
await p.evaluate(()=>{ui.speed=4;ui.refresh()});await p.waitForTimeout(6000);await p.evaluate(()=>{S.hero.x+=2});const a=await snap();await reload();const a2=await snap();
ok(a2.mode=='town'&&!a2.v&&Math.abs(a2.dayT-a.dayT)<=3&&a2.x==a.x,`home town: ${a.time} -> ${a2.time}, spot ${a.x},${a.y} -> ${a2.x},${a2.y}`);
// 2. halfway along the road to Mingzhou
await p.evaluate(()=>{ui.close();ui.routeTo('mingzhou')});for(let i=0;i<40&&!(await p.evaluate(()=>RM.hero.path.length&&S.hero.ry<58));i++)await p.waitForTimeout(100);const b1=await snap();await reload();const b2=await snap();
ok(b2.mode=='realm'&&b2.rx==b1.rx&&b2.ry==b1.ry&&Math.abs(b2.dayT-b1.dayT)<=3,`on the road: ${b1.rx},${b1.ry} ${b1.time} -> ${b2.rx},${b2.ry} ${b2.time}`);
ok(b2.goal=='Mingzhou'&&await p.evaluate(()=>/Continue/.test(document.getElementById('route').innerText)),'the route to Mingzhou waits with a Continue button');
// 3. at Mingzhou's gate, then inside the city
await p.evaluate(()=>{ui.close();ui.speed=1;ui.refresh();RM.resume()});for(let i=0;i<40&&!(await p.evaluate(()=>RM.heroTown()&&RM.heroTown().id=='mingzhou'));i++)await p.waitForTimeout(500);
const c1=await snap();const at1=await p.evaluate(()=>RM.heroTown()&&RM.heroTown().id);await reload();const c2=await snap();const at2=await p.evaluate(()=>RM.heroTown()&&RM.heroTown().id);
ok(at1=='mingzhou'&&at2=='mingzhou'&&Math.abs(c2.dayT-c1.dayT)<=3,`at Mingzhou on the realm map: still there after reload (${at1} -> ${at2}, ${c1.time} -> ${c2.time})`);
await p.evaluate(()=>{ui.close();bus.emit('enterCity','mingzhou')});await p.waitForTimeout(2000);await p.evaluate(()=>{ui.close();ui.speed=4;ui.refresh()});await p.waitForTimeout(5000);await p.evaluate(()=>{S.hero.x+=1;S.hero.y+=1});
const d1=await snap();await reload();const d2=await snap();
ok(d2.mode=='town'&&d2.v=='mingzhou'&&d2.x==d1.x&&d2.y==d1.y&&Math.abs(d2.dayT-d1.dayT)<=3&&await p.evaluate(()=>game.scene.isActive('town')),`inside Mingzhou: ${d1.time} at ${d1.x},${d1.y} -> ${d2.v} ${d2.time} at ${d2.x},${d2.y}`);
ok(d2.coin==d1.coin,'cash kept ('+d2.coin+')');
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
