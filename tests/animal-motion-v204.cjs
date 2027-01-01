// v2.04: wild animals move smoothly in 3D. The game is stepped by hand at 60 frames a second and the drawn animals are
// measured each frame: no standing still between steps, no snapping round, no legs jumping between poses.
const {chromium}=require('playwright');
let bad=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)bad++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{const P=WebGL2RenderingContext.prototype;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[n]=()=>{}});// no GPU under test
await p.goto('http://localhost:4173/');await p.waitForFunction(()=>window.ui&&ui.has3d&&document.querySelector('.title'),null,{timeout:40000});
await p.evaluate(()=>document.querySelector('.pc[data-path=fu]').click());await p.waitForTimeout(2500);
await p.evaluate(()=>{S.open.how='x';ui.close();ui.queue=[];S.wx.k='clear';S.dayT=80;const g=game;g.loop.stop();window.clock3=g.loop.time||performance.now();
 const sc=g.scene.getScene('town');window.sc=sc;
 // steps n frames; before() runs ahead of each, and the animal drawn for key is measured after each
 window.track=(key,n,before)=>{const R=[];for(let i=0;i<n;i++){before&&before(i);if(ui.modalOpen){ui.close();ui.queue=[]}clock3+=1000/60;g.step(clock3,1000/60);const a=VILLAGE3D.actor(key);if(!a)continue;
   R.push({x:a.g.position.x,z:a.g.position.z,h:a.g.rotation.y,j:(a.beast?a.beast.legs.flatMap(l=>[l.hip.rotation.z,l.knee.rotation.z]):[])})}
  let still=0,turn=0,leg=0,flips=0;for(let i=1;i<R.length;i++){const p=R[i-1],q=R[i];if(Math.hypot(q.x-p.x,q.z-p.z)<1e-6)still++;const d=Math.abs(Math.atan2(Math.sin(q.h-p.h),Math.cos(q.h-p.h)));turn=Math.max(turn,d);if(d>.35)flips++;q.j.forEach((v,k)=>leg=Math.max(leg,Math.abs(v-p.j[k])))}
  return{n:R.length,still,turn:+turn.toFixed(3),flips,leg:+leg.toFixed(3)}};
});
const R=await p.evaluate(()=>{const out={};const L=S.beasts.filter(b=>b.k!=='bandit'&&b.hp>0);sc.wild.heroHP=1e9;for(const k in S.party)if(typeof S.party[k]==='number')S.party[k]=0;// no escort to draw the animals into a fight

 const hero=(x,y)=>{for(const q of L)q.hp=1e6;sc.hp.x=x;sc.hp.y=y;sc.hpath=[]};
 for(const k of ['boar','tiger','wolf','bear']){const b=L.find(b=>b.k===k);if(!b)continue;
  b.hx=Math.max(6,Math.min(65,b.hx));b.hy=Math.max(6,Math.min(47,b.hy));// dens can lie on the border, where the hero would leave town
  const X=b.hx*32+16,Y=b.hy*32+24,D=b.hx>36?-1:1;// D: towards the middle of the map, so the hero never walks off it
  const calm=()=>{hero(X+D*220,Y);b.rest=1e12};// rest: a tiger that spots a villager stops to bite, which is not a stroll
  for(let y=-3;y<=3;y++)for(let x=-4;x<=9;x++){const c=S.town.t[(b.hy+y)*72+b.hx+D*x];if(c){c.t='G';c.bi=-1;c.deco=null}}// open ground
  // strolling along a slant
  b.x=X;b.y=Y;track(b,30,calm);out[k+' stroll']=track(b,90,()=>{calm();b.t=9;b.wx=b.x+D*40;b.wy=b.y+17;b.st='idle'});
  // chasing to the end of its range with the hero standing just outside
  b.x=X;b.y=Y;out[k+' chase']=track(b,420,()=>{hero(X+D*(7*32+45),Y)});
  // biting: lunge forward and back
  b.x=X;b.y=Y;out[k+' bite']=track(b,240,()=>{hero(X+D*20,Y)})}
 const e=sc.life.extra.find(e=>e.k==='beast'&&e.sp==='deer');
 if(e){const ex=Math.floor(e.x/32),ey=Math.floor(e.y/32);for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const c=S.town.t[(ey+y)*72+ex+x];if(c)c.t='G'}// no pond in its way
  hero(e.x+200,e.y);out['deer stroll']=track(e,90,()=>{hero(e.x+200,e.y);e.t=9;e.hx=e.x;e.hy=e.y;e.dx=10;e.dy=4})}
 out.end={mode:ui.mode,hx:L.map(b=>[b.k,b.hx,b.hy].join())};return out});
for(const [k,v] of Object.entries(R))console.log(k.padEnd(14),JSON.stringify(v));
const {end,...A}=R,all=Object.entries(A);
ok(all.length>=7,'animals of several kinds were measured');
for(const [k,v] of all)if(/stroll/.test(k))ok(v.still<=4,`${k}: moves on every frame (${v.still} of ${v.n} frames without a step)`);
ok(all.every(([,v])=>v.n>=60&&!v.flips&&v.turn<.15),'no animal snaps round, even at the end of its range or after a bite');
// a knee swings at most .23 a frame at a walk and .55 at a full run; the old stutter measured .72 to .80
ok(all.every(([k,v])=>v.leg<(/stroll/.test(k)?.3:.6)),'legs flow from pose to pose');
ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));
await b.close();process.exit(bad?1:0)})();
