import * as T from 'three';
import {at,isW} from './town.js';
import {S} from './state.js';
import {box,clump,lantern,horse,person,tube,boat,begin,finish} from './qmodels.js';
import {goods} from './goods3d.js';

const sides=[-1,1];
// Keep the drawbars, horse and wagon on a single local axis. Each wheel
// and each articulated leg follows distance travelled, even at low FPS.
export function equip(g,route){
 begin(route.seed);
 const {water,d}=route;
 if(water){
  const rower=boat(g);
  const oar=new T.Group();g.add(oar);oar.position.set(.64,.6,.26);
  tube([0,.42,0],[0,-.68,.26],.024,0x60301d,6);
  box(0,-.76,.27,.119,.31,.054,0x975029);finish(oar,false);
  for(const x of [-.83,-.55])goods(d.g,x,.26,0,.72);
  tube([-.83,.25,-.22],[-.83,1.25,-.22],.019,0x73371f,6);
  lantern(-.83,1.07,-.22,.109);
  finish(g,false);
  return {oar,rower}
 }
 const mount=new T.Group();mount.position.x=.554;g.add(mount);
 const rig=horse(mount,route.seed%3);
 const bed=new T.Group();bed.position.x=-.811;g.add(bed);
 box(0,.305,0,1.08,.141,.716,0x6a391e);
 for(const s of sides){
  // One shaft on each side runs from the cart bed to a harness ring.
  tube([.21,.388,s*.332],[1.69,.617,s*.315],.036,0x95542e,10);
  tube([1.69,.617,s*.315],[1.73,.76,s*.244],.026,0x47271a,9);
  tube([1.38,.573,s*.319],[1.38,.89,s*.241],.027,0x492817,9);
  clump(1.69,.617,s*.315,.053,.055,.052,0xd79748);
  for(let i=0;i<3;i++)box(0,.46+i*.084,s*.351,1.06,.078,.048,0xaf743f);
  for(const x of [-.446,.446])box(x,.447,s*.379,.053,.315,.047,0x542b19);
  tube([.46,.406,s*.291],[1.393,.845,s*.246],.023,0x5b3424,6);
  tube([.49,.846,s*.147],[2.14,1.119,s*.147],.012,0x4f3120,6)
 }
 if(d)for(let j=-1;j<1;j++)for(const s of sides)goods(d.g,j*.328-.084,.62,s*.146,.82);
 finish(bed,false);
 const driver=person(bed,1,.299,.487,0,.84);
 driver.arms.forEach(a=>a.rotation.z=1.14);driver.legs.forEach(a=>a.rotation.z=1.31);
 driver.root.rotation.y=0;
 const axle=new T.Group();bed.add(axle);axle.position.y=.322;
 tube([0,0,-.45],[0,0,.45],.05,0x583520,10);
 for(const s of sides){
  const point=j=>[.303*Math.cos(j*Math.PI/7),.303*Math.sin(j*Math.PI/7),s*.414];
  for(let j=0;j<14;j++){
   tube(point(j),point(j+1),.042,0x543423,6);
   tube([0,0,s*.414],point(j),.019,0xcd904c,5)
  }
  clump(0,0,s*.438,.084,.084,.059,0xe0a74e)
 }
 finish(axle,false);return {rig,axle,driver,bed}
}

// A stance foot moves back at ground speed. During recovery it arcs forward.
// Solve the two leg segments to keep the hoof on the ground through stance.
export function gait(rig,phase,walk,time){
 const bob=.018*walk*Math.sin(2*phase);
 rig.chest.position.y=.746+bob;
 rig.neck.rotation.z=.038*Math.sin(time*1.9)+.071*walk*Math.sin(phase);
 rig.tail.rotation.y=.29*Math.sin(time*2.7)+.13*walk*Math.cos(phase);
 for(const {leg,shin,s,d} of rig.legs){
  const t=(phase/(2*Math.PI)+(s<0?.5:0)+(d<0?.25:0))%1;
  const u=t<.5?t*2:(t-.5)*2;
  const x=walk*.176*(t<.5?1-2*u:-Math.cos(Math.PI*u));
  const lift=t<.5?0:.127*Math.sin(Math.PI*u)**2*walk;
  const y=.671-lift,L=.357,M=.319;
  const bend=-d*Math.acos(Math.min(1,(x*x+y*y-L*L-M*M)/(2*L*M)));
  leg.rotation.z=Math.atan2(x,y)-Math.atan2(M*Math.sin(bend),L+M*Math.cos(bend));
  shin.rotation.z=bend
 }
 return bob
}

export function drawCart(a,dist,scale,time){
 const travel=dist<1.35?dist/scale:0;
 a.roll=(a.roll||0)+travel;
 const bob=gait(a.rig,a.roll*Math.PI/.352,travel>.0001?1:0,time);
 a.axle.rotation.z=-a.roll/.322;
 a.driver.body.rotation.z=.042*Math.sin(time*2.3)+bob;
 a.driver.head.rotation.y=.18*Math.sin(time*1.7)
}

export function hitch(m,heroX,heroZ,yawView=0,allowed=null){
 if(!m.c?.visible)return null;
 const yaw=m.dir?(m.axis?-m.dir*Math.PI/2:m.dir<0?Math.PI:0):m.h?Math.atan2(m.c.y-m.h.y,m.h.x-m.c.x):0;
 const dx=Math.cos(yaw),dz=-Math.sin(yaw);
 let x=m.c.x+17*dx,y=m.c.y+17*dz;
 if(Number.isFinite(heroX+heroZ)){
  // Keep the horse clear of the player and offset an end-on train within
  // its lane. Never move the actual simulation or pathfinding coordinates.
  const near=Math.max(0,46-Math.hypot(x-heroX,y-heroZ));
  const side=13*Math.pow(Math.sin(yawView-yaw),2);
  for(const offset of [side,-side,0]){
   const u=x-dx*near-dz*offset,v=y-dz*near+dx*offset;
   if(!allowed||[-.62,0,.62].every(t=>allowed(Math.floor(u/32+dx*t),Math.floor(v/32+dz*t)))){
    x=u;y=v;break
   }
  }
 }
 return {x,y,yaw}
}

export function routes(venues,profile){
 const lines=[],k=S.visiting==='kaifeng',j=S.visiting==='dongjing';
 const dealers=venues.filter(v=>v.domestic&&v.room===3);
 if(!dealers.length)return lines;
 function scan(f,vertical,water,lo,hi){
  const X=i=>vertical?f:i,Y=i=>vertical?i:f;
  const free=i=>{
   const c=at(X(i),Y(i));
   return c&&!c.capb&&c.bi<0&&(water?isW(c)&&!c.road&&!c.bridge:c.road&&(!isW(c)||c.wharfCanal&&c.stoneBr&&f!==20))
  };
  for(let a=lo;a<=hi;){
   if(!free(a)){a++;continue}
   let b=a;while(b<hi&&free(b+1))b++;
   if(b-a>=(water?4:7)){
    const center=(a+b)/2,x=X(center),y=Y(center);
    const distance=d=>Math.hypot(d.px/32-x,d.py/32-y);
    const d=dealers.reduce((p,q)=>distance(p)<distance(q)?p:q);
    const seed=lines.length+1;
    // Turn wagons only at open junctions. Stop short of canal edges.
    const turnAt=i=>[-1,1].every(dz=>{
     const c=at(i,f+dz);return c&&c.bi<0&&!c.capb&&!isW(c)&&c.road
    });
    let start=a+1,end=b-1;
    if(!water){
     while(start<end&&!turnAt(start))start++;
     while(end>start&&!turnAt(end))end--;
    }
    if(water||end-start>=4)lines.push({d,water,f,vertical,lo:water?a+1.09:start+.5,hi:water?b-.09:end+.5,seed})
   }
   a=b+1
  }
 }
 if(profile){
  if(!profile.wealth)return [];
  // Survey the transport corridors instead of assuming a capital street plan.
  const limit=Math.max(1,profile.rank+profile.wealth-1);
  if(profile.rank>0)for(const y of [14,21,18,24,10,28,8,16,19,25,29,32]){
   if(lines.length>=limit)break;
   scan(y,false,false,4,48)
  }
  const carts=lines.splice(0).slice(0,limit);
  for(let y=3;y<36;y++)scan(y,false,true,4,48);
  for(let x=9;x<44;x++)scan(x,true,true,2,36);
  const chosen=[];
  for(const r of lines.sort((a,b)=>(b.hi-b.lo)-(a.hi-a.lo))){
   if(chosen.some(c=>c.vertical===r.vertical&&Math.abs(c.f-r.f)<=1))continue;
   chosen.push(r);if(chosen.length>=limit)break
  }
  return [...carts,...chosen]
 }
 for(const z of [14,19,k?24:22,k?28:j?26:27,k?33:31,k?38:36,k?42:40])
  scan(z,false,false,z<20?39:5,60);
 for(const x of [54,k?15:j?17:18])scan(x,true,true,1,40);
 if(k)scan(18,false,true,11,42);
 if(j)scan(34,true,true,2,19);
 return lines
}

export function travel(route,now){
 const {lo,hi,seed,water,vertical,f}=route;
 const speed=(water?.62:.89)+seed%5*.062;
 const duration=(hi-lo)/speed,stop=water?1.55:2.2;
 const t=(now*.001+seed*4.71)%(2*(duration+stop));
 const back=t>=duration+stop,u=back?t-duration-stop:t;
 const atEnd=u>=duration,turn=Math.max(0,(u-duration)/stop);
 const axis=back?Math.max(lo,hi-u*speed):Math.min(hi,lo+u*speed);
 // Double-ended skiffs scull astern rather than swinging into a narrow quay.
 const yaw=(vertical?-Math.PI/2:0)+(water?0:(back?Math.PI:0)+Math.PI*turn*turn*(3-2*turn));
 return {x:vertical?f+.5:axis,z:vertical?axis:f+.5,yaw,moving:!atEnd}
}
