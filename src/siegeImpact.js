// World units are metres. Simulate at 120 Hz so the projectile cannot
// skip a masonry course, even at 2x speed or during a long render frame.
export function bombardment(blocks,ground=()=>0){
 let seed=421,acc=0,clock=0,lastRam=0,next=1.25,pending=null;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const sim={blocks,bodies:[],shots:[],hits:0,fallen:0,bounces:0,lastLaunch:-10,clock:0};
 const fixed=1/120,g=9.81;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function drop(block,speed){
  block.loose=true;sim.fallen++;
  const mass=block.w*block.d*block.h*(block.wood?560:2200);
  const kick=clamp(speed*90/mass,1.2,6);
  Object.assign(block,{vx:(random()-.5)*kick,vy:random()*kick*.54,vz:kick*(.64+random()*.4),
   ax:0,az:0,spin:(random()-.5)*6,roll:(random()-.5)*4,age:0});
  sim.bodies.push(block)
 }
 function debris(x,y,z,wood,n){
  for(let i=0;i<n;i++){
   const r=.045+random()*.095;
   sim.bodies.push({x,y,z,w:r,h:r,d:r*(wood?3:1),chip:true,color:wood?0xad7045:0xb9a884,
    vx:(random()-.5)*7,vy:random()*4,vz:1+random()*5,ax:0,az:0,spin:random()*13,roll:random()*16,age:0})
  }
 }
 function hit(shot,b){
  sim.hits++;
  const energy=.5*46*(shot.vx**2+shot.vy**2+shot.vz**2);
  const radius=clamp(Math.sqrt(energy/4300),.65,2.16);
  for(const m of blocks)if(!m.loose){
   const d=Math.hypot(m.x-b.x,(m.y-b.y)*1.14);
   if(d<radius)drop(m,Math.abs(shot.vz)*(1-d/radius))
  }
  // Caps and upright merlons lose support with their base.
  for(const m of blocks)if(!m.loose&&blocks.some(q=>q.loose&&!q.age&&
   Math.abs(m.x-q.x)<.04&&Math.abs(m.y-q.y-(m.h+q.h)/2)<.05))drop(m,2);
  debris(shot.x,shot.y,shot.z,b.wood,15)
 }
 function fire(b){
  const sign=b.x<0?-1:1,x=sign*12,z=31,y=3.65;
  const t=2.52,r=.39;
  sim.shots.push({x,y,z,r,vx:(b.x-x)/t,vy:(b.y-y)/t+g*t*.5,vz:(b.z+b.d/2+r-z)/t});
  sim.lastLaunch=clock;sim.side=sign
 }
 sim.aim=(x,y,limit=3)=>{
  let candidate;
  let score=Infinity;
  for(const b of blocks)if(!b.loose){
   const d=Math.hypot(x-b.x,y-b.y);if(d<score){score=d;candidate=b}
  }
  if(score>=limit)return false;
  pending=candidate;return true
 };
 function advance(active){
  clock+=fixed;sim.clock=clock;
  if(active&&clock>=next){
   const sign=Math.floor(clock/2.7)%2?-1:1;
   if(!pending||pending.loose)sim.aim(sign*(10+random()*6),3+random()*1.7,Infinity);
   if(pending&&!pending.loose)fire(pending);
   pending=null;next=clock+2.7
  }
  for(let i=sim.shots.length-1;i>=0;i--){
   const p=sim.shots[i];
   p.x+=fixed*p.vx;p.z+=fixed*p.vz;p.y+=fixed*(p.vy-.5*g*fixed);p.vy-=fixed*g;
   let b=null;
   if(p.z<4)for(const m of blocks)if(!m.loose){
    const dx=Math.max(0,Math.abs(p.x-m.x)-m.w/2),dy=Math.max(0,Math.abs(p.y-m.y)-m.h/2),dz=Math.max(0,Math.abs(p.z-m.z)-m.d/2);
    if(dx*dx+dy*dy+dz*dz<=p.r*p.r){b=m;break}
   }
   if(b||p.z<1.22||p.y<p.r){
    if(b)hit(p,b);
    sim.shots.splice(i,1);
    sim.bodies.push({...p,vx:p.vx*.3,vy:p.vy*.24,vz:-p.vz*.25,w:p.r*2,h:p.r*2,d:p.r*2,rock:true,ax:0,az:0,spin:2,roll:1,age:0})
   }
  }
  for(let i=sim.bodies.length-1;i>=0;i--){
   const p=sim.bodies[i];if(p.rest)continue;
   p.age+=fixed;
   if(p.chip&&p.age>2.4){sim.bodies.splice(i,1);continue}
   p.vy-=g*fixed;p.x+=fixed*p.vx;p.y+=fixed*p.vy;p.z+=fixed*p.vz;
   p.ax+=fixed*p.spin;p.az+=fixed*p.roll;
   const ca=Math.abs(Math.cos(p.ax)),sa=Math.abs(Math.sin(p.ax));
   const half=p.rock?p.r:(p.h*ca*Math.abs(Math.cos(p.az))+p.w*ca*Math.abs(Math.sin(p.az))+p.d*sa)/2;
   let floor=ground(p.x,p.z);
   if(!p.chip)for(const q of sim.bodies)if(q.rest&&!q.chip&&Math.abs(p.x-q.x)<(p.w+q.w)*.4&&Math.abs(p.z-q.z)<(p.d+q.d)*.4&&q.y<p.y)floor=Math.max(floor,q.top);
   if(p.y-half<=floor&&p.vy<0){
    p.y=floor+half;p.vy*=-.27;p.vx*=.57;p.vz*=.57;p.spin*=.46;p.roll*=.46;sim.bounces++;
    if(p.vy<.37){p.rest=true;p.top=p.y+half}
   }
  }
 }
 sim.step=(dt,active,ramHits=0)=>{
  while(lastRam<ramHits){lastRam++;debris(0,1.02,1.76,true,18)}
  acc+=dt;
  while(acc>=fixed){advance(active);acc-=fixed}
 };
 return sim
}
