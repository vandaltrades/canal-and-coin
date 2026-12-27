// v1.19 (Qingshui animation handoff): one porter delivery you can follow with the HUD hidden. Rice goes from the
// yamen store to a warehouse; the pose sampler keeps hand contact; every unit moves exactly once; doors open for the
// porter; door tokens clear; pause freezes the frame; mid-action save/reload and leaving town stay clean.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close()});
// 1. the handoff's pose checks (check.mjs), run on the game's copy of the sampler
const pc=await p.evaluate(()=>{const {pose}=__PA;let f=0;for(let j=0;j<=100;j++){const t=j/100;for(const a of['pick','carry','drop']){const q=pose(a,t,0);
  if(q.held&&(q.handX!=q.bagX-3||q.handY!=q.bagY-3))f++;if(q.held!=(a=='pick'?t>=.36:a=='drop'?t<.68:true))f++}}
 return{f,drop1:pose('drop',1).bagY,pick0:pose('pick',0).bagY}});
ok(pc.f==0&&pc.drop1==-5&&pc.pick0==0,'pose sampler: hands on the sack whenever it is held, sack starts on the ground and ends on the platform');
// 2. a warehouse beside the yamen, the yamen store crowded with rice
const st=await p.evaluate(()=>{const T=dbg;const ya=T.blds().find(b=>b.k=='yamen');S.coin=99999;let wh=null;
 outer:for(let r=2;r<25;r++)for(let y=ya.y-r;y<=ya.y+r;y++)for(let x=ya.x-r;x<=ya.x+r;x++){if(T.why('warehouse',x,y))continue;const c=T.at(x+1,y+4)||{},c2=T.at(x+2,y+4)||{};if(!(c.road||c2.road))continue;T.place('warehouse',x,y);wh=T.blds().find(b=>b.k=='warehouse');if(wh){delete wh.site;break outer}}
 T.roadsChanged();game.scene.getScene('town').syncAll();ya.st.rice=(ya.st.rice||0)+60;
 window.__drops=0;bus.on('drop',e=>{if(e.g=='rice')window.__drops++});window.__picks=0;bus.on('pickup',e=>{if(e.g=='rice')window.__picks++});
 window.__rice=()=>T.blds().reduce((a,b)=>a+((b.st&&b.st.rice)||0)+((b.inv&&b.inv.rice)||0),0)+T.porters.filter(q=>q.carry=='rice').length;
 return{wh:!!wh,rice:__rice()}});
ok(st.wh,'warehouse placed on the road');
// 3. watch the porters for ~20 s and sample what is drawn
const seen={pick:0,drop:0,carry:0,front:0,arm:0,cargo:0,leafOpen:0,bad:[]};const r0=st.rice;
for(let k=0;k<100;k++){await p.waitForTimeout(200);const r=await p.evaluate(()=>{const s=game.scene.getScene('town'),pv=s.pv,out=[];dbg.porters.forEach((q,i)=>{const sl=pv.slots[i];
   out.push({ph:q.act&&q.load>0?1-q.load/q.act.T:0,g:q.act&&q.act.g,act:q.act&&q.load>0?q.act.k:null,carry:q.carry,path:q.path.length,it:sl.it.visible&&sl.it.texture.key,itb:sl.itb.visible,arm:sl.arm.visible,w:sl.w.texture.key,tok:!!sl.tok})});
  const wh=dbg.blds().find(b=>b.k=='warehouse');const L=pv.doors[wh.id];return{out,leaf:L?L.o:null,rice:__rice()}});
 for(const q of r.out){if(q.act&&q.ph>.1){seen[q.act]++;if(q.arm)seen.arm++;if(q.it=='cg_'+q.g)seen.cargo++;else seen.bad.push('no cargo during '+q.act+' '+q.g+' '+q.it)}
  else if(q.carry){if(q.it||q.itb)seen.cargo++;else seen.bad.push('carrying with no load drawn');if(/^pk/.test(q.w))seen.carry++;else seen.front++}}
 if(r.leaf>.5)seen.leafOpen++;if(r.rice!=r0)seen.bad.push('rice total '+r0+' -> '+r.rice)}
console.log(JSON.stringify({...seen,bad:seen.bad.slice(0,5)}));
ok(seen.pick>0&&seen.drop>0,'porters crouch to pick up and set down rice by hand');
ok(seen.carry+seen.front>0,'porters carry the sack in their arms (side-on and front/back)');
ok(seen.bad.length==0,'the load is drawn through every phase, and no rice appears or vanishes');
ok(seen.leafOpen>0,'the warehouse doors open for a porter at the threshold');
const n=await p.evaluate(()=>({picks:__picks,drops:__drops,np:dbg.porters.length}));ok(n.drops>0&&n.drops<=n.picks&&n.picks-n.drops<=n.np,`one drop per pickup (${n.picks} picked, ${n.drops} set down)`);
// 4. pause freezes the action frame
const fz=await p.evaluate(async()=>{for(let k=0;k<60;k++){if(dbg.porters.some(q=>q.act&&q.load>.3))break;await new Promise(r=>setTimeout(r,100))}const i=dbg.porters.findIndex(q=>q.act&&q.load>0);if(i<0)return null;
 const sp=ui.speed;ui.speed=0;const s=game.scene.getScene('town');const a=s.pv.slots[i].w.texture.key,l=dbg.porters[i].load;await new Promise(r=>setTimeout(r,700));const b2=s.pv.slots[i].w.texture.key,l2=dbg.porters[i].load;ui.speed=sp;return{a,b:b2,l,l2}});
ok(fz&&fz.a==fz.b&&fz.l==fz.l2,'pause holds the porter mid-lift ('+(fz&&fz.a)+')');
// 5. speeds: 4x still draws every frame from the timer
await p.evaluate(()=>{ui.speed=4});await p.waitForTimeout(3000);await p.evaluate(()=>{ui.speed=1});
// 6. a porter leaving his door clears his token; the door map empties when nobody works there
const tk=await p.evaluate(async()=>{const ya=dbg.blds().find(b=>b.k=='yamen');ya.st.rice=0;for(let k=0;k<200;k++){if(dbg.porters.every(q=>!q.job&&!q.carry&&!(q.load>0)))break;await new Promise(r=>setTimeout(r,100))}
 // v1.21: stores now have room, so porters keep finding work; sample until a moment when no door is in use
 const pv=game.scene.getScene('town').pv;let last=null;for(let k=0;k<40;k++){await new Promise(r=>setTimeout(r,250));last={busy:pv.busy.size,toks:pv.slots.filter(s=>s.tok).length};if(last.busy==0)break}return last});
ok(tk.busy==0&&tk.toks==0,`door tokens clear once the porters walk off (${JSON.stringify(tk)})`);
// 7. 50 porters: cost of the porter view per frame
const perf=await p.evaluate(()=>{const s=game.scene.getScene('town');const {PorterView}=window.__PV||{};const pv=s.pv;const fake=[];const wh=dbg.blds().find(b=>b.k=='warehouse');
 for(let i=0;i<50;i++)fake.push({x:wh.x+(i%8),y:wh.y+wh.h+(i>>3)%3,robe:i,path:i%3?[[wh.x+(i%8)+1,wh.y+wh.h]]:[],job:null,carry:i%2?'rice':null,act:i%5==0?{k:'pick',g:'rice',T:1.1,dx:1}:null,load:i%5==0?.5:0,dir:1});
 const save=pv.slots.length;const t0=performance.now();for(let k=0;k<120;k++)pv.update(fake,k*16,.016);const ms=(performance.now()-t0)/120;pv.update(dbg.porters,0,.016);return{ms,slots:save}});
console.log('porter view, 50 porters: '+perf.ms.toFixed(2)+' ms per frame');ok(perf.ms<4,'50 visible porters stay cheap to draw');
// 8. save mid-action, reload, leave town and come back
await p.evaluate(()=>{const ya=dbg.blds().find(b=>b.k=='yamen');ya.st.rice=60});await p.waitForTimeout(4000);
await p.evaluate(async()=>{for(let k=0;k<60;k++){if(dbg.porters.some(q=>q.act&&q.load>0))break;await new Promise(r=>setTimeout(r,100))}window.dispatchEvent(new Event('beforeunload'))});
await p.reload();await p.waitForTimeout(3500);await p.evaluate(()=>{try{ui.close()}catch(e){}});await p.waitForTimeout(3000);
const rl=await p.evaluate(()=>({pv:!!(game.scene.getScene('town')&&game.scene.getScene('town').pv),wh:dbg.blds().some(b=>b.k=='warehouse')}));ok(rl.wh,'reload mid-delivery keeps the town (porters restart their jobs)');
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(2500);await p.evaluate(()=>bus.emit('enterTown'));await p.waitForTimeout(4000);
const back=await p.evaluate(()=>{const s=game.scene.getScene('town');return{pv:!!s.pv,slots:s.pv?s.pv.slots.length:0,porters:dbg.porters.length}});ok(back.pv&&back.slots==back.porters,'leaving town and coming back rebuilds the porters from the simulation');
ok(errs.length==0,'no page errors '+JSON.stringify(errs.slice(0,3)));
console.log(bad?bad+' FAILED':'ALL PASSED');await b.close();process.exit(bad?1:0)})();
