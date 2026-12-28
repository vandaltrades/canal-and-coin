import {cavalryCommand} from './fieldCavalry.js';

// Street columns use the field riders' trail, but file down at gates and
// share one routing field when the leader turns out of sight.
export function streetColumn(battle,army,site,move,see,march){
 const {nav}=battle,{index,point,reach,near,field,objective,route}=nav;
 const open=(x,z)=>reach[index(x,z)]>=0;
 const mounts=army.filter(u=>u.mounted);
 for(const u of mounts){u.stun=u.vx=u.vz=0}
 const c=cavalryCommand({sides:[mounts],started:true},{open,snap:(x,z)=>point(near(x,z)),files:site.gap<2?1:2});
 c.rallyPoint=route[Math.max(0,route.length-9)];
 c.distance=u=>objective.d[near(u.px,u.pz)];
 c.active=u=>u===c.leader||u.mode==='escort';
 const take=c.take,release=c.release;
 let path=null,goal=null;
 c.take=preferred=>{
  for(const u of mounts)if(Number.isFinite(u.fall))u.hp=0;
  const lead=take(preferred);
  if(!lead)return null;
  c.parked=false;goal=path=null;
  for(const u of mounts)if(u.hp>0){
   u.manual=true;u.drive=u.focus=u.goal=null;u.command='Hold'
  }
  return lead
 };
 c.release=()=>{
  release();goal=path=null;c.parked=false;
  for(const u of mounts){u.vx=u.vz=0;u.drive=null}
 };
 c.regroup=()=>{
  if(!c.leader)return;
  c.rally();c.parked=battle.started&&c.distance(c.leader)<=21;
  goal=c.parked?field(...c.rallyPoint):null;
  c.leader.goal=goal;c.leader.drive=null
 };
 c.prepare=()=>{
  if(!c.leader)return;
  for(const u of mounts)if(Number.isFinite(u.fall))u.hp=0;
  c.update();
  if(!c.leader)return;
  const u=c.leader;
  if(!path||Math.hypot(path.p[0]-u.px,path.p[1]-u.pz)>2.3)path=field(u.px,u.pz);
  if(u.drive||u.goal!==goal){c.parked=false;goal=null}
  if(goal&&Math.hypot(u.px-goal.p[0],u.pz-goal.p[1])<.65){
   goal=u.goal=null;
   const [x,z]=route[Math.max(0,route.length-6)];
   u.yaw=Math.atan2(x-u.px,z-u.pz);c.rally()
  }
 };
 c.ride=(u,dt)=>{
  const x=u.px,z=u.pz;
  if(u===c.leader){
   if(u.drive){
    const [a,b]=u.drive,len=Math.hypot(a,b)||1;
    const dx=a*8.6/len-u.vx,dz=b*8.6/len-u.vz;
    // Rein in lateral momentum on a sharp turn through a narrow breach.
    const turning=(a*u.vx+b*u.vz)/len<Math.hypot(u.vx,u.vz)*.88;
    const f=Math.min(1,dt*(turning?24:7)/(Math.hypot(dx,dz)||1));
    move(u,u.vx+dx*f,u.vz+dz*f,dt*Math.hypot(u.vx+dx*f,u.vz+dz*f))
   }else if(u.goal)march(u,u.goal,dt)
  }else{
   const [a,b]=u.slot;
   if(see(u,{px:a,pz:b})){
    const d=Math.hypot(a-x,b-z);
    if(d>.16)move(u,a-x,b-z,dt*Math.min(9.8,u.pace+d*3.1));
    else u.yaw=u.facing
   }else march(u,path,dt)
  }
  if(!battle.started||battle.clock<.65)u.pz=Math.max(2.55,u.pz);
  u.vx=(u.px-x)/dt;u.vz=(u.pz-z)/dt;
  if(!u.vx&&!u.vz)u.walk=false
 };
 c.impact=(u,v,dt)=>{
  const speed=Math.hypot(u.vx,u.vz);
  if(speed<5.8||v.stagger>0||u.impactTime>battle.clock)return;
  const x=u.vx/speed,z=u.vz/speed;
  if((v.px-u.px)*x+(v.pz-u.pz)*z<.2)return;
  u.impactTime=battle.clock+.52;
  const dir=(v.px-u.px)*z>(v.pz-u.pz)*x?1:-1;
  v.knock=[x*2.2+z*dir*4,z*2.2-x*dir*4];v.stagger=.7;
  u.breaks=(u.breaks||0)+1;u.cool=0
 };
 return c
}
