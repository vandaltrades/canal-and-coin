// A rider tracks a place in a rank along the commander's actual trail.
// Bends propagate from the point to the rear. Each horse still has its own
// acceleration, collision, terrain, damage and impact calculations.
export function cavalryCommand(battle,land){
 const riders=battle.sides[0].filter(u=>u.mounted);
 const c={leader:null,riders,ready:0,total:0,depth:0,breaks:0};
 const trail=[];
 let rows=[],lastCount=0,startingBreaks=0;
 function arrange(){
  const lead=c.leader,fx=Math.sin(lead.yaw),fz=Math.cos(lead.yaw);
  const rest=riders.filter(u=>u.hp>0&&u!==lead);
  const lateral=u=>-fz*(u.px-lead.px)+fx*(u.pz-lead.pz);
  rest.sort((a,b)=>Math.hypot(a.px-lead.px,a.pz-lead.pz)-Math.hypot(b.px-lead.px,b.pz-lead.pz));
  rows=[];lastCount=c.total=rest.length+1;
  const width=land.files||Math.max(5,Math.ceil(Math.sqrt(c.total)*1.25));
  for(let i=0;i<rest.length;){
   const row=rest.slice(i,i+Math.min(width,rows.length+2)).sort((a,b)=>lateral(a)-lateral(b));
   rows.push(row);i+=row.length
  }
  c.depth=rows.length*2.35;
  for(const u of [lead,...rest]){
   u.mode=u===lead?'hold':'escort';u.target=u.seek=u.detour=null;
   u.slot=[u.px,u.pz]
  }
 }
 function resetTrail(){
  const u=c.leader;
  trail.length=0;
  trail.push({x:u.px,z:u.pz,yaw:u.yaw,d:0})
 }
 c.release=()=>{
  for(const u of riders)if(u.mode==='escort'){
   u.mode='hold';u.slot=[u.px,u.pz];u.facing=u.yaw
  }
  if(!battle.started)for(const u of battle.sides[0])if(u.deployment){
   [u.px,u.pz]=u.deployment;u.slot=[u.px,u.pz]
  }
  c.leader=null;rows=[];trail.length=0
 };
 c.rally=()=>{
  if(!c.leader?.hp)return;
  arrange();resetTrail();c.update()
 };
 c.take=preferred=>{
  const lead=riders.find(u=>u.hero&&u.hp)||riders.find(u=>u===preferred&&u.hp)||riders.find(u=>u.hp);
  if(!lead)return null;
  c.leader=lead;
  startingBreaks=riders.reduce((n,u)=>n+(u.breaks||0),0);
  if(!battle.started){
   // Deployment is allowed only before the clock starts. Put the point
   // forward and reserve separate dry positions for the files behind it.
   for(const u of riders)u.deployment??=[u.px,u.pz];
   const occupied=new Set();
   for(const u of battle.sides[1])land.snap(u.px,u.pz,occupied);
   const gate=battle.gate;
   const fx=gate?gate.b[0]-gate.a[0]:0,fz=gate?gate.b[1]-gate.a[1]:-1;
   const friendly=gate?(x,z)=>x*fx+z*fz<=-3:null;
   lead.yaw=Math.atan2(fx,fz);
   [lead.px,lead.pz]=land.snap(-6*fx,-6*fz,occupied,friendly);
   arrange();
   rows.forEach((row,j)=>row.forEach((u,i)=>{
    const side=Math.round((i-(row.length-1)/2)*1.92),back=Math.round((j+1)*2.35);
    [u.px,u.pz]=land.snap(lead.px-fz*side-fx*back,lead.pz+fx*side-fz*back,occupied,friendly);
    u.yaw=lead.yaw
   }));
   // Open a central passage when deploying a large wedge. Repeated
   // toggles always use the original positions, never stack the offset.
   const gap=c.depth<5?0:Math.max(...rows.map(row=>row.length))+1;
   for(const u of battle.sides[0])if(!u.mounted){
    u.deployment??=[u.px,u.pz];
    const [x,z]=u.deployment;
    const shift=-fz*x+fx*z<0?-gap:gap;
    [u.px,u.pz]=land.snap(x-fz*shift,z+fx*shift,occupied,friendly);
    u.slot=[u.px,u.pz]
   }
  }else arrange();
  resetTrail();c.update();return lead
 };
 c.update=()=>{
  const lead=c.leader;
  if(!lead)return;
  if(!lead.hp){c.release();return}
  let count=0,breaks=0;
  for(const u of riders){if(u.hp)count++;breaks+=u.breaks||0}
  c.breaks=breaks-startingBreaks;
  if(count!==lastCount)arrange();
  const prev=trail[0],travel=Math.hypot(lead.px-prev.x,lead.pz-prev.z);
  const speed=Math.hypot(lead.vx,lead.vz);
  const yaw=speed>.35&&lead.stun<=0?Math.atan2(lead.vx,lead.vz):prev.yaw;
  const head={x:lead.px,z:lead.pz,yaw,d:prev.d+travel};
  if(travel>.23)trail.unshift(head);
  while(trail.length>2&&head.d-trail[trail.length-2].d>c.depth+1)trail.pop();
  c.ready=1;c.tailX=lead.px;c.tailZ=lead.pz;
  let k=0;
  for(let j=0;j<rows.length;j++){
   const row=rows[j],back=(j+1)*2.35,wanted=head.d-back;
   while(k+1<trail.length&&trail[k+1].d>wanted)k++;
   const a=trail[k],b=trail[k+1];
   const extra=Math.max(0,a.d-wanted);
   const f=b?extra/(a.d-b.d):0;
   const angle=b?a.yaw+Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw))*f:a.yaw;
   const fx=Math.sin(angle),fz=Math.cos(angle);
   const x=b?a.x+f*(b.x-a.x):a.x-fx*extra,z=b?a.z+f*(b.z-a.z):a.z-fz*extra;
   c.tailX=x;c.tailZ=z;
   for(let i=0;i<row.length;i++){
    const u=row[i],offset=(i-(row.length-1)/2)*1.92;
    let side=offset;
    while(Math.abs(side)>.15&&!land.open(x-fz*side,z+fx*side))side*=.65;
    let px=x-fz*side,pz=z+fx*side;
    if(!land.open(px,pz))[px,pz]=land.snap(px,pz);
    u.slot[0]=px;u.slot[1]=pz;u.facing=angle;
    u.pace=Math.min(10.7,speed);
    if(u.stun<=0&&Math.hypot(u.px-px,u.pz-pz)<1.65)c.ready++
   }
  }
 };
 return c
}
