import {person} from './qmodels.js';

// Search the actual street grid. Prefer routes inland and away from flame
// fronts. The first cell is the accessible doorstep, never the roof centre.
export function escapeRoute(nav,door,fires){
 const {point,near,index,reach,step}=nav;
 const start=near(...door),queue=[start],parent=new Map([[start,null]]);
 let best=start,score=-Infinity;
 for(let k=0;k<queue.length&&k<650;k++){
  const cell=queue[k],[x,z]=point(cell);
  const safe=Math.min(24,...fires.map(b=>Math.hypot(Math.max(0,Math.abs(x-b.x)-b.w/2),Math.max(0,Math.abs(z-b.z)-b.d/2))));
  const value=safe+Math.min(9,-z*.35);
  if(value>score){best=cell;score=value}
  if(safe>17&&z< -10)break;
  for(const [a,b] of [[0,-step],[step,0],[-step,0],[0,step]]){
   const n=index(x+a,z+b);
   if(z+b> -2.3||parent.has(n)||!(reach[n]>=0))continue;
   parent.set(n,cell);queue.push(n)
  }
 }
 const path=[];
 for(let i=best;i!=null;i=parent.get(i))path.push(point(i));
 return path.reverse()
}

export function evacuation(scene,nav,targets){
 const running=[],pool=[],sites=targets.filter(t=>t.timber&&!t.ruined&&t.lot.residents);
 const state={running,total:0,dead:0,last:null};
 function rig(i){
  if(pool.length)return pool.pop();
  const a=person(scene,[9,3,11,2,7][i%5],0,0,0,i%5===3?.82:1.23);
  a.root.traverse(m=>{if(m.isMesh)m.material.onBeforeCompile=()=>{}});
  return a
 }
 state.step=dt=>{
  for(const t of sites)if(t.timber.burn&&!t.evacuated){
   t.evacuated=true;state.last=t;
   const fires=sites.filter(v=>v.timber.heat).map(v=>v.timber);
   const route=escapeRoute(nav,t.door,fires);
   for(let i=0;i<t.lot.residents;i++){
    const [x,z]=route[0];
    running.push({home:t,exposure:0,x,z,route,next:1,phase:i,delay:i*.38,pace:3.8+(i%3)*.21});
    state.total++
   }
  }
  for(let i=running.length-1;i>=0;i--){
   const u=running[i];
   // Doorway congestion is most dangerous after several roofs catch.
   // Once clear of a fire, crossing open streets adds no exposure.
   const b=u.home.timber;
   if(u.delay>0)u.exposure+=dt*b.heat*(1+Math.min(2,sites.filter(t=>t.timber.heat>.4).length)*.28);
   else for(const t of sites){
    const fire=t.timber;
    if(!fire.heat||Math.abs(u.x-fire.x)>fire.w*.5+.95||Math.abs(u.z-fire.z)>fire.d*.5+.95)continue;
    u.exposure+=dt*fire.heat
   }
   if(u.exposure>=.32){
    if(u.rig){u.rig.root.visible=false;pool.push(u.rig)}
    u.home.lot.dead=(u.home.lot.dead||0)+1;
    state.dead++;running.splice(i,1);continue
   }
   if((u.delay-=dt)>0)continue;
   if(!u.rig){u.rig=rig(i);u.rig.root.visible=true}
   const {root,body,legs,arms}=u.rig;
   if(u.next>=u.route.length){
    root.visible=false;pool.push(u.rig);running.splice(i,1);continue
   }
   let [x,z]=u.route[u.next];
   // Recheck the next crossing when another wall comes down.
   if(!(nav.reach[nav.index(x,z)]>=0)){
    u.route=escapeRoute(nav,[u.x,u.z],sites.filter(t=>t.timber.heat).map(t=>t.timber));u.next=1;continue
   }
   const dx=x-u.x,dz=z-u.z,d=Math.hypot(dx,dz),walk=Math.min(d,dt*u.pace);
   u.x+=dx*walk/(d||1);u.z+=dz*walk/(d||1);
   if(d<=walk)u.next++;
   u.phase+=walk*5.6;
   root.position.set(u.x,.06,u.z);root.rotation.y=Math.atan2(-dz,dx);
   body.rotation.z=-.23;body.position.y=.28+.06*Math.abs(Math.sin(u.phase));
   for(let j=0;j<2;j++){
    const swing=Math.sin(u.phase)*(j?1:-1);
    legs[j].rotation.z=swing*.86;arms[j].rotation.z=.37-swing*.79
   }
  }
 };
 return state
}
