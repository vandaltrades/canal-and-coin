import {streetColumn} from './streetColumn.js';
// Three routing cells per town tile. Fields are shared by all soldiers
// with the same destination. A doorway snaps to its nearest reachable apron.
export function streets(site){
 const step=.95,W=351,N=W*(204+Math.ceil((site.depth||39)/step)),origin=195*W+175;
 const index=(x,z)=>origin+Math.round(x/step)+Math.round(z/step)*W;
 const point=i=>[(i%W-175)*step,(Math.floor(i/W)-195)*step];
 const clear=new Uint8Array(N),queue=new Int32Array(N),dirs=[1,-1,W,-W];
 function raster(sealed){
  clear.fill(0);
  for(let i=0;i<N;i++){
   const [x,z]=point(i);
   if(Math.abs(x)<163&&z>-182&&z<(site.depth||39)&&(Math.abs(z)>1.9||(!sealed&&Math.abs(x)<site.gap-.28)))clear[i]=1
  }
  for(const s of site.sections||[])if(s.front&&s.destroyed){
   for(let j=-2;j<=2;j++)for(let k=Math.ceil((s.x-s.w/2+Math.min(1.55,s.w*.25))/step);k<=(s.x+s.w/2-Math.min(1.55,s.w*.25))/step;k++)clear[origin+j*W+k]=1
  }
  for(const obstacle of site.blocked){
   if(obstacle.destroyed)continue;
   const [x,z,a,b]=obstacle;
   for(let j=Math.ceil((z-b)/step);j<=(z+b)/step;j++)
    for(let k=Math.ceil((x-a)/step);k<=(x+a)/step;k++)
     if(Math.abs(k)<175)clear[origin+j*W+k]=0
  }
  if(!sealed)for(let j=-2;j<=2;j++)for(let k=-3;k<=3;k++)if(Math.abs(k)*step<site.gap-.28)clear[origin+j*W+k]=1;
 }
 raster(false);
 function flood(start){
  const dist=new Int32Array(N);dist.fill(-1);
  dist[start]=0;queue[0]=start;
  for(let j=0,end=1;j<end;j++){
   const i=queue[j];
   for(const off of dirs){
    const n=i+off;if(!clear[n]||dist[n]>=0)continue;
    queue[end++]=n;dist[n]=dist[i]+1
   }
  }
  return dist
 }
 const reach=flood(origin);
 function near(x,z){
  const s=index(x,z);
  if(reach[s]>=0)return s;
  for(let r=1;r<200;r++)for(let j=-r;j<=r;j++)for(const off of [r*W+j,-r*W+j,j*W+r,j*W-r])
   if(reach[s+off]>=0)return s+off;
  return origin
 }
 const cache=new Map();
 function field(x,z){
  const goal=near(x,z);
  if(cache.has(goal))return cache.get(goal);
  if(cache.size>=12)cache.delete(cache.keys().next().value);
  const d=flood(goal),p=point(goal);
  const f={goal,d,p,next(i,s=0){
   let n=i;
   for(let j=0;j<4;j++){
    const a=i+dirs[(j+s)&3];
    if(d[a]>=0&&d[a]<d[n])n=a
   }
   return n
  }};
  cache.set(goal,f);return f
 }
 const court=site.targets.reduce((a,b)=>!a||b.priority>a.priority?b:a,null)||{name:'Command post',door:[0,-12]};
 const objective=field(...court.door),route=[];
 for(let i=origin;i!==objective.goal;i=objective.next(i))route.push(point(i));
 route.push(objective.p);
 // Refresh shared fields in place. Existing individual orders and the
 // cavalry trail retain their references even after another wall falls.
 function breach(sealed){
  raster(sealed);
  const start=index(0,6),access=flood(start);
  if(access[objective.goal]<0){raster(false);return false}
  reach.set(access);
  for(const f of new Set([objective,...cache.values()]))f.d.set(flood(f.goal));
  route.length=0;
  for(let i=start;i!==objective.goal;i=objective.next(i))route.push(point(i));
  route.push(objective.p);
  return true
 }
 return {width:W,breach,index,point,field,near,reach,objective,route,court,origin,step}
}

// The battle owns its soldiers. Only survivors of the wall assault can
// enter town. Route fields give directions, never move a formation as one.
export function streetBattle(site,ranks,live,stats){
 const nav=streets(site),{objective,route,point,near,index,reach,field}=nav;
 const army=ranks.filter(u=>!u.side),guards=ranks.filter(u=>u.side);
 const base=field(0,6),ratio=Math.max(.3,Math.min(3,stats.you/stats.str));
 const battle={nav,clock:0,lead:null,control:0,remaining:guards.length,started:false};
 const distance=(a,b)=>Math.sqrt((a.px-b.px)**2+(a.pz-b.pz)**2);
 function see(a,b){
  const n=Math.ceil(distance(a,b)*2);
  for(let i=1;i<n;i++)if(!(reach[index(a.px+(b.px-a.px)*i/n,a.pz+(b.pz-a.pz)*i/n)]>=0))return false;
  return true
 }
 // Reserve a separate reachable tile for each guard along the approach.
 const occupied=new Set();
 // Expand from the four approach posts once for large garrisons. Repeating
 // a ring search for every guard was quadratic during the Jin invasion.
 const reserve=[];
 if(guards.length>512){
  const seen=new Uint8Array(reach.length);
  for(const f of [.14,.38,.65,.97]){
   const [x,z]=route[Math.floor(f*(route.length-1))],p=near(x,z);
   if(!seen[p]&&point(p)[1]<-2){seen[p]=1;reserve.push(p)}
  }
  for(let j=0;j<reserve.length;j++){
   const p=reserve[j];
   for(const n of [p-1,p+1,p-nav.width,p+nav.width]){
    if(reach[n]>=0&&!seen[n]&&n<(Math.floor(nav.origin/nav.width)-2)*nav.width){
     seen[n]=1;reserve.push(n)
    }
   }
  }
 }
 let cursor=0;
 function post(x,z){
  if(reserve.length)return point(reserve[cursor++%reserve.length]);
  const start=near(x,z);
  if(!occupied.has(start)){occupied.add(start);return point(start)}
  for(let r=1;r<160;r++)for(let i=-r;i<=r;i++)for(const [dx,dz] of [[i,-r],[i,r],[r,i],[-r,i]]){
   const p=index(x+dx*nav.step,z+dz*nav.step);
   if(z+dz*nav.step< -2&&reach[p]>=0&&!occupied.has(p)){occupied.add(p);return point(p)}
  }
  return point(start)
 }
 for(const u of ranks){
  u.maxHp=u.hp=u.mounted?(u.hero?10:1.4):1;u.cool=u.phase/6;
  if(u.side&&(u.row%3===2||u.row>=36)){
   const f=[.14,.38,.65,.97][Math.floor(u.i/6)%4];
   const [x,z]=route[Math.floor(f*(route.length-1))];
   u.dry=post(x+Math.sin(u.phase)*2.6,z+Math.cos(u.phase)*2.6)
  }
 }
 function order(group,unit,action,dest){
  for(const u of army)if(unit?u===unit:group===3||group===u.cohort){
   u.command=action;u.goal=dest||null;u.focus=null
  }
 }
 battle.order=order;
 function move(u,dx,dz,ds){
  const len=Math.hypot(dx,dz);if(len<.015)return;
  const k=Math.min(1,ds/len),x=u.px+dx*k,z=u.pz+dz*k;
  const horizontal=reach[index(x,u.pz)]>=0,vertical=reach[index(u.px,z)]>=0;
  if(horizontal&&vertical&&reach[index(x,z)]>=0){u.px=x;u.pz=z}
  else if(horizontal&&(!vertical||Math.abs(dx)>Math.abs(dz)))u.px=x;
  else if(vertical)u.pz=z;
  else return;
  u.yaw=Math.atan2(dx,dz);u.walk=true
 }
 function march(u,f,dt){
  const cell=near(u.px,u.pz),n=f.next(cell,u.i);
  const [x,z]=point(n);
  move(u,x-u.px,z-u.pz,dt*(u.mounted?6.7:3.5+.16*(u.i%6)))
 }
 const column=battle.column=streetColumn(battle,army,site,move,see,march);
 // A direct order only replaces the selected soldier's path.
 battle.drive=(u,x,z)=>{
  if(!u||u.side||u.hp<=0||u.fall!==Infinity||u.py>.2||u.delay>0)return;
  u.manual=true;u.goal=null;u.focus=null;u.command='Hold';
  u.drive=[x,z];live.started=true
 };
 function drive(u,dt){
  const [dx,dz]=u.drive;
  move(u,dx,dz,dt*(u.mounted?7.8:4.6));
  if(!battle.started)u.pz=Math.max(2.1,u.pz)
 }
 battle.pre=dt=>{
  column.prepare();
  for(const u of army)if(u.manual&&u.fall===Infinity){
   u.walk=false;
   if(column.active(u))column.ride(u,dt);else if(u.drive)drive(u,dt);else if(u.goal)march(u,u.goal,dt)
  }
 };
 battle.step=dt=>{
  battle.clock+=dt;
  if(!battle.started){
   battle.started=true;
   for(const u of ranks){
    if(!u.hero&&u.threshold<(u.side?live.pressure*.32:live.wings[u.cohort].damage)&&u.fall===Infinity){u.fall=live.elapsed;u.streetFall=true}
    u.command??=u.side?'Guard':live.wings[u.cohort].order;
    u.delay=u.py>0?u.py/3:0;
    if(u.delay){
     const [x,z]=point(near(u.px,u.side||u.py>site.deck*.9?-2.85:3.8));
     u.landing=[x,z]
    }
   }
  }
  column.prepare();
  const active=ranks.filter(u=>u.fall===Infinity&&u.hp>0);
  let lead=null,best=Infinity,inside=0,enemy=0;
  const buckets=new Map(),zones=[new Map(),new Map()];
  const zone=u=>Math.floor(u.px/6)+1024*Math.floor(u.pz/6);
  const key=u=>Math.floor(u.px*.92)+1024*Math.floor(u.pz*.92);
  // A stationary reserve outside bow range needs no contact search.
  // Recompute the wake area each step, including manually steered riders.
  const wake=new Set();
  if(reserve.length)for(const u of active)if(!u.side){
   const id=Math.floor(u.px/14)+1024*Math.floor(u.pz/14);
   if(wake.has(id))continue;
   wake.add(id)
  }
  function distant(u){
   if(!u.side||!reserve.length||u.stagger>0||u.delay>0)return false;
   const id=Math.floor(u.px/14)+1024*Math.floor(u.pz/14);
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(wake.has(id+i+1024*j))return false;
   return true
  }
  battle.remaining=0;
  for(const u of active){
   u.walk=false;u.strike=false;
   if(u.side)battle.remaining++;
   u.resting=distant(u);
   if(u.resting){u.cool=Math.max(0,u.cool-dt);continue}
   if(u.delay>0){
    const f=Math.min(1,dt/u.delay);u.py*=1-f;
    u.px+=(u.landing[0]-u.px)*f;u.pz+=(u.landing[1]-u.pz)*f;
    u.delay-=dt;continue
   }
   const k=key(u);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(u);
   const id=zone(u),map=zones[u.side];if(!map.has(id))map.set(id,[]);map.get(id).push(u);
   const d=objective.d[near(u.px,u.pz)];
   if(!u.side&&d<best){lead=u;best=d}
   if(d<5){if(u.side)enemy++;else inside++}
  }
  const prior=battle.lead;
  battle.lead=prior&&prior.fall===Infinity&&objective.d[near(prior.px,prior.pz)]<=best+7?prior:lead;
  if(!lead&&active.every(u=>u.side))return live.finish(false,'The assault was repulsed');
  for(const u of active){
   if(u.resting||u.delay>0||u.hp<=0)continue;
   if(u.stagger>0){
    u.stagger-=dt;move(u,...u.knock,dt*Math.max(0,u.stagger)*6);continue
   }
   let foe=null,range=u.side?6: u.command==='Volley'?10:4;
   const search=zone(u),r=range>6?2:1,opponents=zones[1-u.side];
   for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const others=opponents.get(search+j*1024+i);if(!others)continue;
    for(const v of others){
    if(v.hp<=0||v.fall!==Infinity||v.delay>0||Math.abs(v.px-u.px)>range||Math.abs(v.pz-u.pz)>range)continue;
    const d=distance(u,v);
    if(d<range&&see(u,v)){range=d;foe=v}
    }
   }
   if(u.focus?.hp>0&&u.focus.fall===Infinity){
    const d=distance(u,u.focus);
    if(d<6&&see(u,u.focus)){range=d;foe=u.focus}
   }else if(u.focus){u.focus=u.goal=null}
   u.cool-=dt;
   const bow=u.command==='Volley';
   const formation=column.active(u);
   if(formation)column.ride(u,dt);else if(u.drive)drive(u,dt);
   if(foe&&range<(bow?10:u.mounted?1.95:1.42)){
    if(formation)column.impact(u,foe,dt);
    if(!u.walk)u.yaw=Math.atan2(foe.px-u.px,foe.pz-u.pz);u.strike=true;
    // A rider passing through a packed melee can only be struck from
    // one side at a time. Prevent simultaneous hits from stacked ranks.
    if(u.cool<=0&&!(foe.mounted&&foe.hitUntil>battle.clock)){
     if(foe.mounted)foe.hitUntil=battle.clock+.28;
     u.cool=.82+.09*(u.i%4);
     if(bow)u.shot=[battle.clock,u.px,u.pz,foe.px,foe.pz];
     foe.hp-=u.side?.19/Math.sqrt(ratio):(bow?.17:u.mounted?.64:.47)*Math.sqrt(ratio);
     if(foe.hp<=0){
      foe.fall=live.elapsed;foe.streetFall=true;
      if(!foe.side)live.loss+=1/army.length
     }
    }
   }else if(formation||u.drive){/* already steered */}
   else if(foe&&(u.side||u.command==='Assault')){
    move(u,foe.px-u.px,foe.pz-u.pz,dt*(u.mounted?6:3.3))
   }else if(!u.side&&!bow&&u.command!=='Hold'){
    march(u,u.command==='Regroup'?base:u.goal||objective,dt)
   }
   // Local spacing, including queues at narrow gates.
   let dx=0,dz=0;
   const k=key(u);
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const list=buckets.get(k+i+j*1024);if(!list)continue;
    for(const v of list)if(u!==v){
     const d=distance(u,v),gap=u.mounted||v.mounted?1.08:.66;
     if(d<gap){const a=(gap-d)/(d||1);dx+=d?(u.px-v.px)*a:Math.sin(u.phase);dz+=d?(u.pz-v.pz)*a:Math.cos(u.phase)}
    }
   }
   const yaw=u.yaw,walk=u.walk;
   if(u!==column.leader)move(u,dx,dz,dt*2.6);u.yaw=yaw;u.walk=walk
  }
  live.inside=Math.max(0,1-best/Math.max(1,route.length));
  const present=!column.leader||(!column.parked&&column.distance(column.leader)<5);
  battle.control=Math.max(0,battle.control+(present&&inside&&!enemy?dt:-dt*.65));
  if(live.loss>=.85)live.finish(false,'The assault broke in the streets');
  else if(battle.control>=4)live.finish(true,nav.court.name+' secured')
 };
 return battle
}
