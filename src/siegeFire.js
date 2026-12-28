// Burning pitch travels with each arrow until its tip crosses the target
// plane. Heat then belongs to the timber, even while a door swings open.
export function fireArrows(gap,blocks,houses=[]){
 const panels=[],shafts=[],wood=blocks.filter(b=>b.wood);
 for(const side of [-1,1])for(let i=0;i<4;i++){
  panels.push({side,x:side*gap*(i+.5)/4,y:1.3,z:1.7,w:gap/4,h:3.5,wood:true})
 }
 let clock=0,next=0,seq=0;
 const fuel=[...panels,...wood];
 const embers=[];
 const distance=(a,b)=>Math.hypot(Math.max(0,Math.abs(a.x-b.x)-(a.w+b.w)/2),
  Math.max(0,Math.abs(a.z-b.z)-((a.d||0)+b.d)/2));
 function spread(source,range){
  const nearby=houses.filter(b=>!b.burn&&!b.pending&&distance(source,b)<range);
  nearby.sort((a,b)=>distance(source,a)-distance(source,b));
  const b=nearby[0];if(!b)return;
  b.pending=true;
  embers.push({from:source,to:b,t:0,duration:1+distance(source,b)*.16})
 }
 const sim={houses,embers,panels,shafts,fuel,heat:0,hits:0,clock:0};
 function shoot(u){
  const i=seq++,target=i%3===2&&wood.length?wood[(i*13)%wood.length]:panels[[1,6,2,5][i%4]];
  if(target.loose)return;
  const x=u.px,z=u.pz,y=1.05,t=Math.max(.58,Math.hypot(x-target.x,z-target.z)/26);
  if(z<=3)return;
  const ty=target.y+(target.side?(i*7%13)*.16-.5:0);
  shafts.push({x,y,z,vx:(target.x-x)/t,vy:(ty-y)/t+4.905*t,vz:((target.side?1.7:target.z+target.d/2)-z)/t,target,age:0})
 }
 sim.step=(dt,archers,open)=>{
  sim.clock=clock+=dt;
  if(!open&&archers.length&&clock>=next){
   next=clock+1.75;
   for(const a of archers)if(a.fall===Infinity)shoot(a)
  }
  for(let i=shafts.length-1;i>=0;i--){
   const p=shafts[i],b=p.target;p.age+=dt;
   if(p.age>5||b.loose||open&&!p.stuck){shafts.splice(i,1);continue}
   if(p.stuck)continue;
   const plane=b.side?1.7:b.z+b.d/2;
   const t=Math.min(dt,(plane-p.z)/p.vz);
   p.x+=p.vx*t;p.y+=t*(p.vy-4.905*t);p.vy-=9.81*t;p.z+=p.vz*t;
   if(p.z<=plane+.0001){
    p.stuck=true;sim.hits++;
    if(Math.abs(p.y-b.y)<b.h/2&&Math.abs(p.x-b.x)<b.w/2)b.heat=Math.min(1,(b.heat||0)+.68)
   }
  }
  for(let i=embers.length-1;i>=0;i--){
   const e=embers[i];e.t+=dt/e.duration;
   if(e.t>=1){
    e.to.heat=.24;e.to.pending=false;embers.splice(i,1)
   }
  }
  for(const b of houses)if(b.heat){
   b.burn=(b.burn||0)+dt;
   b.heat=Math.max(0,Math.min(1,b.heat+dt*(b.burn<14?.27:-.27)));
   if(b.burn>4&&!b.spread){b.spread=true;spread(b,4.8)}
  }
  sim.heat=0;
  for(const b of fuel)if(b.heat&&!b.loose){
   b.burn=(b.burn||0)+dt;
   b.heat=Math.max(0,Math.min(1,b.heat+dt*(b.burn>8?-.42:.19)));
   if(b.side)sim.heat+=b.heat/panels.length;
   if(b.burn>3&&!b.spread){
    b.spread=true;
    if(b.side&&Math.abs(b.x)<gap*.26||!b.side&&Math.abs(b.x)<18)spread(b,22)
   }
   if(b.burn>2&&b.heat>.8)for(const q of fuel){
    if(q.side===b.side&&!q.loose&&!q.burn&&Math.abs(b.x-q.x)<b.w*1.2)q.heat=.16
   }
  }
 };
 return sim
}
