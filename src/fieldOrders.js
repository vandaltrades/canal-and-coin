import {column} from './escortBattle.js';
import {cavalryCommand} from './fieldCavalry.js';
import {bindRoster} from './siegeOrders.js';
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
const dist=(a,b)=>Math.hypot(a.px-b.px,a.pz-b.pz);
const role=k=>/^(l?cav)$/.test(k)?'horse':/^(l?archer|l?xbow)$/.test(k)?'bow':'foot';
export function enemyRanks(k,str,men){
 const n=men??Math.max(3,Math.round(str/({bandit:1.5,jin:3,liao:3,xia:2.5}[k]||1.6)));
 const cav=Math.round(n*({jin:.6,liao:.6,xia:.55}[k]||0)),archer=Math.round((n-cav)*.24);
 return {cav,archer,spear:n-cav-archer}
}
export function fieldBattle(stats,land){
 const ranks=[],sides=[[],[]],used=new Set();
 function add(side,kind,hero=false){
  const type=role(kind),mounted=type==='horse',hp=hero?Math.max(2,Math.min(10,stats.you/8)):mounted?1.55:type==='foot'?1.1:.85;
  const u={i:ranks.length,side,kind,type,mounted,hero,hp,max:hp,fall:Infinity,yaw:side?0:Math.PI,
   vx:0,vz:0,stride:0,stun:0,shock:0,cool:(ranks.length*.618)%1,walk:false,strike:false,mode:'hold',rest:2,seek:null,refresh:0,detour:null,hit:-Infinity,incoming:0,ax:0,az:0,px:0,pz:0,slot:null,facing:0,target:null,body:null,weapon:null,boots:null,far:null,contingent:0,steerTime:0,scan:0,mark:null};
  ranks.push(u);sides[side].push(u)
 }
 if(stats.hero)add(0,stats.roster.some(g=>g.cav||g.lcav)?'cav':'hero',true);
 // bindRoster assigns classes by popping from the end of each pool.
 for(const g of stats.roster.slice().reverse())for(const [k,n] of Object.entries(g).reverse())for(let i=0;i<n;i++)add(0,k);
 for(const [k,n] of Object.entries(stats.enemy))for(let i=0;i<n;i++)add(1,k);
 const casualties=bindRoster(ranks,stats.roster);
 for(const [side,group] of sides.entries()){
  const foot=group.filter(u=>u.type==='foot'),bows=group.filter(u=>u.type==='bow'),horses=group.filter(u=>u.mounted);
  const width=Math.max(5,Math.ceil(Math.sqrt(foot.length)*2)),sign=side?-1:1;
  const gate=stats.gate;
  const guard=!side&&gate?.defending;
  // Defending archers must be within bowshot of the gate. Put the first
  // files behind four spear ranks, with the rest of the army in reserve.
  const screen=guard?Math.min(4,Math.ceil(foot.length/width)):0;
  const shooters=guard?Math.min(5,Math.ceil(bows.length/width)):0;
  const onApproach=gate?(x,z)=>sign*((gate.a[0]-gate.b[0])*x+(gate.a[1]-gate.b[1])*z)>=3:null;
  for(const row of [foot,bows,horses])row.forEach((u,i)=>{
   const bow=u.type==='bow',horse=u.mounted,wing=i%2?-1:1;
   const cols=horse?Math.max(2,Math.ceil(Math.sqrt(row.length/3))):Math.min(width,row.length);
   const j=horse?Math.floor(i/2):i,r=Math.floor(j/cols);
   const x=horse?wing*(width*.52+2+(j%cols)*1.6):j%cols-(cols-1)/2;
   const line=horse?r*2.3+6:bow?(screen+r+(r>=shooters?Math.ceil(foot.length/width)-screen:0))*1.1:(r+(r>=screen?shooters:0))*1.1;
   const z=guard?4+line:sign*(12+(bow?Math.ceil(foot.length/width)+3:horse?1:0)+r*(horse?2.3:1.1));
   if(stats.aid){
    const {dx,dz}=stats.aid,offset=side?-z+1:3+z-12;
    [u.px,u.pz]=land.snap(dx*(x+(side?7:0))-dz*offset,dz*(x+(side?7:0))+dx*offset,used);
    u.yaw=Math.atan2(side?dz:-dz,side?-dx:dx)
   }else if(stats.gate){
    const {a,b}=stats.gate,dx=b[0]-a[0],dz=b[1]-a[1];
    [u.px,u.pz]=land.snap(-dz*x-dx*z,dx*x-dz*z,used,onApproach);
    u.yaw=Math.atan2(dx*sign,dz*sign)
   }else [u.px,u.pz]=land.snap(x,z,used);
   u.slot=[u.px,u.pz];u.facing=u.yaw
  })
 }
 const start=sides.map(s=>s.length),s= {ranks,sides,start,gate:stats.gate,alive:start.slice(),shots:[],time:0,started:false,breaks:0,stops:0,volleys:0,event:'',until:0};
 const aid=s.column=stats.aid?column(stats.aid,land,used):null;
 const approach=!aid&&land.routes?.(),heading=[0,0];
 const cavalry=s.cavalry=cavalryCommand(s,land);
 function detach(units){
  if(cavalry.leader&&[...units].some(u=>u.mounted&&!u.side))cavalry.release()
 }
 const force=[stats.you/Math.max(1,start[0]),stats.str/Math.max(1,start[1])];
 const power=!start[0]?1:clamp(Math.sqrt(force[0]/Math.max(.1,force[1])),.52,2.4);
 function note(msg){s.event=msg;s.until=s.time+1.8}
 function finish(win,reason){
  if(!s.result)s.result={win,reason,elapsed:s.time,loss:start[0]?1-s.alive[0]/start[0]:0,protectedLoss:aid?aid.count-aid.left():0,enemyLeft:s.alive[1],casualties:casualties(),breaks:s.breaks,volleys:s.volleys}
 }
 s.withdraw=()=>{
  if(aid)for(const u of aid.units)if(!u.safe)u.hp=0;
  finish(false,aid?'The column was abandoned':'Withdrew from the field')
 };
 s.line=(units,x,z,dx=0,dz=0)=>{
  detach(units);
  const len=Math.hypot(dx,dz),tx=len>1?dx/len:1,tz=len>1?dz/len:0,slots=new Set();
  const living=units.filter(u=>u.hp>0&&!u.side).sort((a,b)=>Number(a.mounted)-Number(b.mounted)||Number(a.type==='bow')-Number(b.type==='bow')||(a.px-b.px)*tx+(a.pz-b.pz)*tz);
  let depth=0;
  for(const type of ['foot','bow','horse']){
   const group=living.filter(u=>u.type===type),gap=type==='horse'?1.7:1;
   if(!group.length)continue;
   const minimum=large?Math.ceil(Math.sqrt(group.length)):1;
   const width=Math.min(group.length,Math.max(minimum,Math.round(len>1?len/gap:Math.sqrt(group.length)*2)));
   group.forEach((u,i)=>{
    const a=(i%width-(width-1)/2)*gap,b=depth+Math.floor(i/width)*(u.mounted?2.2:1.05);
    u.slot=land.snap(x+tx*a-tz*b,z+tz*a+tx*b,slots);u.facing=Math.atan2(tz,-tx);
    u.mode='move';u.target=null;u.detour=null
   });
   depth+=Math.ceil(group.length/width)*(type==='horse'?2.2:1.05)+1.6
  }
  s.started=true
 };
 s.hold=units=>{
  detach(units);
  for(const u of units)if(!u.side&&u.hp){
   u.mode='hold';u.slot=[u.px,u.pz];u.facing=u.yaw;
   u.target=u.seek=u.detour=null;u.steerTime=0
  }
  s.started=true
 };
 s.focus=(units,enemy)=>{detach(units);for(const u of units)if(!u.side){u.target=enemy;u.mode='pursue'}s.started=true};
 function hurt(u,damage){
  if(u.hp<=0)return;
  u.hp-=damage;u.hit=s.time;
  if(u.hp<=0){u.hp=0;u.fall=s.time;if(!u.protected){s.alive[u.side]--;if(large){alive[u.i]=0;if(space)space[tile(u.px,u.pz)]--}}}
 }
 function lineOfSight(a,b){
  const d=dist(a,b),y=land.h(a.px,a.pz)+1,end=land.h(b.px,b.pz)+.8;
  for(let j=2;j<d;j+=2){
   const t=j/d,x=a.px+(b.px-a.px)*t,z=a.pz+(b.pz-a.pz)*t;
   if(land.h(x,z)+(land.wall?.(x,z)?4:0)>y+(end-y)*t+9*t*(1-t))return false
  }
  return true
 }
 const key=(x,z)=>Math.floor(x/4)+65536*Math.floor(z/4);
 const zones=new Map();
 // Rear ranks advance every step, but share a strategic target per
 // eight-metre square. Contact, commands and missiles stay individual.
 const large=ranks.length>2000&&!aid,goals=[new Map(),new Map()];
 const extent=land.radius||Math.ceil(Math.sqrt(ranks.length)*3+100);
 const stride=2*Math.ceil(extent/2)+36,offset=(stride>>1)*(stride+1);
 const heads=new Int32Array(large?stride*stride:0),next=new Int32Array(large?ranks.length:0);
 const cell=(x,z)=>offset+Math.floor(x*.5)+Math.floor(z*.5)*stride;
 // Compact collision data keeps the inner neighbour scan out of the
 // renderer's per-soldier object graphs. Indices remain stable on death.
 // Reserve physical room during the step, so a whole file cannot
 // simultaneously enter the same narrow patch of bank. No roster limit.
 const width=land.w||2*extent+1,mid=Math.floor(width/2)*(width+1);
 // Compact only the working set. Keep stable IDs and complete rosters for rendering and losses.
 const active=large?ranks.slice():null;
 const space=large&&land.w?new Uint16Array(width*width):null;
 const tile=(x,z)=>mid+Math.round(x)+width*Math.round(z);
 const nRanks=large?ranks.length:0;
 const px=new Float64Array(nRanks),pz=new Float64Array(nRanks);
 const mounted=new Uint8Array(nRanks),alive=new Uint8Array(nRanks).fill(1);
 if(large)for(const u of ranks)mounted[u.i]=+u.mounted;
 const archery=[new Map(),new Map()];
 const sector=(x,z)=>Math.floor(x/16)+Math.floor(z/16)*65536;
 // For each occupied 16 m cell mark potential contacts within one
 // (melee) or two (archery) cells. Mixed flanks cannot activate the
 // entire rear merely by widening an army's bounding rectangle.
 const pitch=Math.ceil(extent/16)*2+10,centre=(pitch>>1)*(pitch+1);
 const threat=[new Uint8Array(pitch*pitch),new Uint8Array(pitch*pitch)];
 const zoneId=(x,z)=>centre+Math.floor(x/16)+Math.floor(z/16)*pitch;
 let turn=0;
 function objective(u){
  const k=key(u.px*.5,u.pz*.5),cache=goals[u.side];
  let target=cache.get(k);
  if(target?.hp)return target;
  let best=Infinity,nearest;
  // Query occupied sectors. A whole sector can be skipped if even
  // its closest edge is farther away than the current target.
  for(const list of archery[1-u.side].values()){
   if(!list.length)continue;
   const dx=Math.max(0,Math.abs(u.px-list.x)-9),dz=Math.max(0,Math.abs(u.pz-list.z)-9);
   const d=dx*dx+dz*dz;
   if(d<best&&list.some(v=>v.hp)){best=d;nearest=list}
  }
  best=Infinity;
  if(nearest)for(const v of nearest)if(v.hp){
   const d=(u.px-v.px)**2+(u.pz-v.pz)**2;
   if(d<best){best=d;target=v}
  }
  cache.set(k,target);return target
 }
 function indexRanks(){
  heads.fill(0);space?.fill(0);turn++;
  for(const map of archery)for(const list of map.values())list.length=0;
  if(turn%18===1){goals[0].clear();goals[1].clear()}
  threat[0].fill(0);threat[1].fill(0);
  let len=0;
  for(const u of active)if(u.hp){
   active[len++]=u;
   const map=archery[u.side],id=sector(u.px,u.pz);
   let list=map.get(id);if(!list){list=[];list.x=Math.floor(u.px/16)*16+8;list.z=Math.floor(u.pz/16)*16+8;map.set(id,list)}
   list.push(u);
   px[u.i]=u.px;pz[u.i]=u.pz;
   if(space)space[tile(u.px,u.pz)]++;
   const k=cell(u.px,u.pz);next[u.i]=heads[k];heads[k]=u.i+1;
   if(list.length===1){
    const mask=threat[1-u.side],k=zoneId(u.px,u.pz);
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)
     mask[k+j*pitch+i]|=Math.abs(i)<2&&Math.abs(j)<2?3:2
   }
  }
  active.length=len
 }
 function near(u,r,visit){
  if(large){
   if(r>4){
    const enemies=archery[1-u.side],id=sector(u.px,u.pz);
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
     const list=enemies.get(id+i+j*65536);
     if(list&&Math.abs(list.x-u.px)<r+9&&Math.abs(list.z-u.pz)<r+9)for(const v of list)if(v.hp&&(Math.abs(v.px-u.px)>1.4||Math.abs(v.pz-u.pz)>1.4)&&Math.abs(v.px-u.px)<=r&&Math.abs(v.pz-u.pz)<=r)visit(v)
    }
    r=1.4
   }
   const k=cell(u.px,u.pz),n=Math.ceil(r*.5);
   for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
    for(let a=heads[k+i+j*stride];a;a=next[a-1]){
     const id=a-1;
     if(id!==u.i&&Math.abs(px[id]-u.px)<=r&&Math.abs(pz[id]-u.pz)<=r&&ranks[id].hp)visit(ranks[id])
    }
   }
   return
  }
  const k=key(u.px,u.pz),span=Math.ceil(r/4);
  for(let j=-span;j<=span;j++)for(let i=-span;i<=span;i++){
   const list=zones.get(k+i+j*65536);
   if(list)for(const v of list)if(u!==v&&v.hp>0&&Math.abs(v.px-u.px)<=r&&Math.abs(v.pz-u.pz)<=r)visit(v)
  }
 }
 // Keep this hot loop separate from callbacks for arrows and scatter.
 function contact(u,locked,speed,best){
  const x0=u.px,z0=u.pz,k=cell(x0,z0),self=u.i,split=start[0];
  const horse=u.mounted,charge=horse&&speed>6,ours=!u.side,bow=u.type==='bow';
  let sx=0,sz=0,pick=-1;
  for(let row=k-stride;row<=k+stride;row+=stride)for(let col=row-1;col<=row+1;col++){
   for(let a=heads[col];a;a=next[a-1]){
    const id=a-1;
    if(id===self||!alive[id])continue;
    const x=px[id]-x0,z=pz[id]-z0,r2=x*x+z*z;
    if(r2>4)continue;
    const enemy=(id<split)!==ours;
    if(enemy&&r2<best&&(!locked||locked.i===id||r2<2.25)&&
       (!bow||locked?.i===id||ranks[id].incoming<3)){pick=id;best=r2}
    const gap=horse||mounted[id]?1.32:.84;
    if(r2<gap*gap&&r2>1e-6&&!(enemy&&charge)){
     const t=gap/Math.sqrt(r2)-1;sx-=x*t;sz-=z*t
    }
   }
  }
  u.ax=sx;u.az=sz;
  return pick
 }
 function impact(u,v,speed){
  const x=u.vx/speed,z=u.vz/speed;
  if((v.px-u.px)*x+(v.pz-u.pz)*z<.32||v.mounted||u.shock>0||v.stun>0)return false;
  const frontal=-(x*Math.sin(v.yaw)+z*Math.cos(v.yaw));
  const brace=v.type==='foot'&&frontal>.74&&v.rest>.85&&v.mode==='hold'&&!v.hero;
  u.shock=.48;
  if(brace){
   u.vx=-x*2;u.vz=-z*2;u.stun=.75;hurt(u,.62);s.stops++;note('Spears stopped the charge');return true
  }
  const force=(speed/9)*(frontal<.5?1.4:1);
  let displaced=0;
  near(v,2.8,w=>{if(w.side===v.side&&!w.mounted&&w.stun<=0&&dist(w,v)<2.3){knock(w);displaced++}});
  function knock(w){
   const dir=(w.px-u.px)*z-(w.pz-u.pz)*x>0?1:-1;
   w.vx=(x*3+dir*z*4.6)*force;w.vz=(z*3-dir*x*4.6)*force;w.stun=1.15*force;w.rest=0;
   if(w.mode==='hold')w.mode='move'
  }
  knock(v);hurt(v,.56*force);u.vx*=.73;u.vz*=.73;
  if(displaced){u.breaks=(u.breaks||0)+1;s.breaks++;note('Formation broken · '+(displaced+1)+' scattered')}else note('Rider impact');
  return true
 }
 s.step=(dt,manual,dx=0,dz=0)=>{
  if(!s.started||s.result)return;
  if(manual?.mounted&&manual!==cavalry.leader&&(dx||dz))cavalry.release();
  cavalry.update();
  s.time+=dt;zones.clear();
  aid?.tick(dt);
  const living=large?active:ranks.filter(u=>u.hp>0);
  if(approach)approach.update(s.time,sides[1],sides[0]);
  if(large)indexRanks();else for(const u of aid?living.concat(aid.units.filter(u=>u.hp)):living){
   const k=key(u.px,u.pz);if(!zones.has(k))zones.set(k,[]);zones.get(k).push(u)
  }
  for(let i=s.shots.length-1;i>=0;i--){
   const a=s.shots[i];a.age+=dt;
   if(a.age>=a.duration){
    near({px:a.x,pz:a.z},1.15,v=>{if(v.side!==a.side&&!a.hit&&Math.hypot(v.px-a.x,v.pz-a.z)<.94){hurt(v,a.damage);a.hit=true}});
    a.target.incoming--;s.shots[i]=s.shots[s.shots.length-1];s.shots.pop()
   }
  }
  for(const u of living){
   if(!u.hp)continue;
   const escort=u.mode==='escort',lead=u===cavalry.leader;
   const driven=u===manual&&(dx||dz),bow=u.type==='bow',range=bow?25:u.mounted?1.94:1.34;
   u.cool-=dt;u.shock-=dt;u.stun-=dt;u.strike=u.cool>.57;
   let foe=null,d=Infinity,ax=0,az=0,sepX=0,sepZ=0;
   const speed=Math.sqrt(u.vx*u.vx+u.vz*u.vz);
   const locked=u.target?.hp>0?u.target:null;
   const danger=large?threat[u.side][zoneId(u.px,u.pz)]:3;
   const rear=large&&!driven&&!lead&&!locked&&!escort&&u.stun<=0&&!(danger&(bow?2:1));
   if(large&&bow&&u.cool>0&&u.mode==='hold'&&!u.side&&speed===0&&!driven&&!(danger&1)){u.rest+=dt;continue}
   if(rear&&u.mode==='hold'&&speed===0&&(!u.side||s.time<=(u.mounted?1.4:6))){u.rest+=dt;continue}
   if(rear&&u.mode==='pursue'&&u.seek?.hp&&!u.detour&&(turn+u.i)%5!==0){
    u.steerTime+=dt;travel(u,dt,speed,u.ax,u.az);continue
   }
   // During reload a stationary archer needs local collisions only.
   const aim=bow&&(!large||!rear&&u.cool<=0&&s.time>=u.scan);
   if(large&&bow){
    if(aim)u.scan=s.time+.16+(u.i%7)*.013;
    else if(!locked&&u.mark?.hp&&dist(u,u.mark)<=range){foe=u.mark;d=dist(u,foe)}
   }
   if(large&&!aim){
    const pick=contact(u,locked,speed,d*d);
    sepX=u.ax;sepZ=u.az;
    if(pick>=0){foe=ranks[pick];d=dist(u,foe)}
   }else near(u,bow?range:4,v=>{
    const x=v.px-u.px,z=v.pz-u.pz,r=Math.sqrt(x*x+z*z);
    if(v.side!==u.side&&r<d&&(!bow||v===locked||!(v.incoming>=3))&&(!locked||locked===v||r<1.5)){foe=v;d=r}
    const gap=v.mounted||u.mounted?1.32:.84;
    if(r<gap&&r>.001&&!(u.mounted&&speed>6&&v.side!==u.side)){
     const t=(gap-r)/r;sepX-=x*t;sepZ-=z*t
    }
   });
   if(large&&aim)u.mark=foe;
   if(locked&&!foe){foe=locked;d=dist(u,foe)}
   if(u.side&&s.time>(aid ? .8 : u.mounted?1.4:6)&&u.mode==='hold'&&(!foe||d>range))u.mode='pursue';
   if(u.mode==='pursue'&&(!foe||d>range)&&(!locked||locked.hp<=0)){
    if(!u.seek?.hp||s.time>u.refresh){
     u.refresh=s.time+.7+(u.i%7)*.04;
     const reachable=u.side&&approach?ranks[approach.target(u)]:null;
     if(reachable?.hp)u.seek=reachable;
     else if(large)u.seek=objective(u);
     else{
     let best=Infinity;
     for(const v of aid&&u.side?sides[0].concat(aid.units):sides[1-u.side])if(v.hp>0){
      const r=(u.px-v.px)**2+(u.pz-v.pz)**2;if(r<best){best=r;u.seek=v}
     }
     }
    }
    if(u.seek?.hp){foe=u.seek;d=dist(u,foe)}
   }
   if(u.stun>0){const friction=Math.exp(-3*dt);u.vx*=friction;u.vz*=friction}
   else{
    const hit=u.mounted&&speed>6.1&&foe&&d<1.84&&impact(u,foe,speed);
    if(driven){ax=dx;az=dz;u.mode='hold';u.target=null;u.slot=[u.px,u.pz]}
    else if(escort){
     ax=u.slot[0]-u.px;az=u.slot[1]-u.pz;
     if(Math.hypot(ax,az)<.18&&u.pace<.2){ax=az=0;u.yaw=u.facing}
    }
    else if(u.mode==='move'){
     ax=u.slot[0]-u.px;az=u.slot[1]-u.pz;
     if(Math.hypot(ax,az)<.48){u.mode='hold';ax=az=0;u.yaw=u.facing}
    }else if(foe&&u.mode==='pursue'&&(d>range||bow&&!lineOfSight(u,foe))){ax=foe.px-u.px;az=foe.pz-u.pz}
    if(!hit&&foe&&foe.hp>0&&d<=range&&u.cool<=0&&(!bow||lineOfSight(u,foe))){
     if(!driven&&!escort&&!lead&&u.mode!=='move'&&(u.mode!=='hold'||bow||u.mounted))u.yaw=Math.atan2(foe.px-u.px,foe.pz-u.pz);
     const damage=(u.side?1/power*(stats.lossMul||1):power)*(u.hero?1.1:u.mounted?.53:.35);
     if(bow&&d>2){
      const duration=d/27,aim=u.i*1.87+s.volleys*.69,spread=d*.048;
      foe.incoming=(foe.incoming||0)+1;
      s.shots.push({target:foe,sx:u.px,sz:u.pz,x:foe.px+foe.vx*duration*.86+spread*Math.sin(aim),z:foe.pz+foe.vz*duration*.86+spread*Math.cos(aim*3),age:0,duration,side:u.side,damage:damage*.91});s.volleys++
     }else hurt(foe,damage);
     u.cool=bow?1.92:.82;u.strike=true
    }
    if(!hit){
     let pace=lead?9.3:u.mounted?10.7:3.35;
     let mag=Math.sqrt(ax*ax+az*az);
     if(escort&&!u.detour){
      // Match the rank's velocity, then correct lateral drift without
      // galloping past an already stationary slot.
      const correction=Math.min(3.2,10.7/(mag||1));
      ax=ax*correction+Math.sin(u.facing)*u.pace;
      az=az*correction+Math.cos(u.facing)*u.pace;
      mag=Math.hypot(ax,az);pace=Math.min(10.7,mag)
     }
     if(mag>0){
      ax/=mag;az/=mag;
      const pursuit=u.side&&approach&&!locked&&u.mode==='pursue'&&!driven;
      if(pursuit&&(d>5||!land.open(u.px+ax,u.pz+az))&&approach.guide(u,heading,space)){
       const length=Math.sqrt(heading[0]**2+heading[1]**2)||1;
       ax=heading[0]/length;az=heading[1]/length;u.detour=null
      }else if(!driven&&(!land.open(u.px+ax,u.pz+az)||u.detour>s.time)){
       if(!land.open(u.px+ax,u.pz+az))u.detour=s.time+Math.max(.95,mag/pace);
       const dest=escort||u.mode==='move'?u.slot:[foe.px,foe.pz];
       const [x,z]=land.detour(u.px,u.pz,...dest,!!locked);const len=Math.hypot(x-u.px,z-u.pz)||1;ax=(x-u.px)/len;az=(z-u.pz)/len
      }
     }
     const slope=land.h(u.px+ax,u.pz+az)-land.h(u.px,u.pz);
     if(u.detour&&s.time>=u.detour)u.detour=null;
     const max=pace*clamp(1-slope*.83,.38,1.1)*(land.tile(u.px,u.pz)===2?.54:1);
     const vx=ax*max-u.vx,vz=az*max-u.vz,accel=escort?8.8:u.mounted?(mag?5.2:10):21;
     const t=Math.min(1,(dt+(rear?u.steerTime:0))*accel/(Math.sqrt(vx*vx+vz*vz)||1));u.vx+=vx*t;u.vz+=vz*t
    }
   }
   u.steerTime=0;u.ax=sepX;u.az=sepZ;
   travel(u,dt,speed,sepX,sepZ)
  }
  function travel(u,dt,speed,sepX,sepZ){
   // Do not let accumulated crowd pressure catapult a soldier across
   // a river or wall. Apply only a bounded separation velocity.
   const pressure=sepX*sepX+sepZ*sepZ;
   if(pressure>.16&&u.stun<=0){
    const into=-(u.vx*sepX+u.vz*sepZ);
    if(into>0){
     const brake=into/pressure*Math.min(.95,pressure*.85);
     u.vx+=brake*sepX;u.vz+=brake*sepZ
    }
   }
   const push=3/Math.max(1,Math.abs(sepX),Math.abs(sepZ));
   const x=u.px+dt*(u.vx+sepX*push),z=u.pz+dt*(u.vz+sepZ*push);
   const old=space?tile(u.px,u.pz):0;
   if(space)space[old]--;
   if(land.open(x,u.pz)&&(!space||space[tile(x,u.pz)]<2))u.px=x;else u.vx=0;
   if(land.open(u.px,z)&&(!space||space[tile(u.px,z)]<2))u.pz=z;else u.vz=0;
   if(space)space[tile(u.px,u.pz)]++;
   if(large){px[u.i]=u.px;pz[u.i]=u.pz}
   u.walk=speed>.24;u.stride+=dt*speed*4.3;u.rest=u.walk?0:u.rest+dt;
   if(u.walk&&u.stun<=0)u.yaw=Math.atan2(u.vx,u.vz)
  }
  if(aid){
   if(!aid.left())finish(false,aid.cart?'All supplies were seized':'No refugees survived');
   else if(!aid.units.some(u=>u.hp))finish(true,'The column reached safety');
   else if(s.alive[1]<=Math.floor(start[1]*.14))finish(true,'The bandits broke and fled');
   return
  }
  for(const side of [0,1])if(s.alive[side]<=Math.floor(start[side]*.14)){finish(!!side,side?'The enemy line has routed':'Your force has routed');return}

 };
 return s
}
