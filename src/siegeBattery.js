import {fireArrows} from './siegeFire.js';
import * as T from 'three';
import {tube,box} from './qmodels.js';
import {bombardment} from './siegeImpact.js';

export function battery(scene,site,batch,ground,doors,texture){
 const fire=fireArrows(site.gap,site.masonry,site.targets.filter(t=>!t.ruined).map(t=>t.timber).filter(Boolean));
 const sim=bombardment(site.masonry,ground);
 sim.fire=fire;
 const wood=0x754122,arms=[];
 for(const sign of [-1,1]){
  const rack=new T.Group(),arm=new T.Group();
  rack.position.set(sign*12,0,31);scene.add(rack);rack.add(arm);
  for(const x of [-.74,.74]){
   box(x,0,0,.23,.28,4.5,wood);
   for(const end of [-1,1])tube([x,.19,end*1.83],[x,2.67,0],.12,wood,6)
  }
  tube([-.93,2.62,0],[.93,2.62,0],.14,0x423329,7);
  batch(rack);
  arm.position.y=2.62;
  tube([0,0,-1.02],[0,0,2.99],.099,wood,7,.069);
  for(let i=-2;i<=2;i++)tube([0,0,-.91],[i*.27,-1.38,-1.3],.026,0x795832,5);
  box(0,-.12,2.84,.74,.18,.74,0x493522);
  batch(arm);arms.push({sign,arm})
 }
 const dummy=new T.Object3D(),color=new T.Color();
 function mesh(geometry,n){
  const m=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),n);
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m
 }
 const blocks=mesh(new T.BoxGeometry(),site.masonry.length+1800);
 const rocks=mesh(new T.IcosahedronGeometry(.5,1),160);
 function draw(m,b){
  if(m.count>=m.instanceMatrix.count)return;
  dummy.position.set(b.x,b.y,b.z);dummy.scale.set(b.w,b.h,b.d);dummy.rotation.set(b.ax||0,0,b.az||0);dummy.updateMatrix();
  m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,color.setHex(b.color||0x5a5348).multiplyScalar(1-Math.min(.83,(b.burn||0)*.14)))
 }
 const shafts=mesh(new T.CylinderGeometry(.025,.018,1,5),64);
 const mist=texture(64,64,ctx=>{
  const g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'white');g.addColorStop(.42,'rgba(255,255,255,.57)');g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 });
 sim.mist=mist;
 function plume(add){
  const m=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:mist,transparent:true,opacity:add?1:.48,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}),1200);
  m.frustumCulled=false;scene.add(m);return m
 }
 const glow=plume(true),smoke=plume(false),up=new T.Vector3(0,1,0),dir=new T.Vector3();
 const light=new T.PointLight(0xff7025,0,10);scene.add(light);light.position.set(0,2,3);
 function spark(m,x,y,z,w,h,c,alpha){
  if(m.count>=1200)return;
  dummy.position.set(x,y,z);dummy.scale.set(w,h,1);dummy.updateMatrix();
  m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,color.setHex(c).multiplyScalar(alpha))
 }
 function hinge(b){return doors.find(d=>d.position.x*b.side>0).rotation.y}
 function burn(cam){
  glow.count=smoke.count=shafts.count=0;
  const t=fire.clock;
  for(const door of doors){
   const side=Math.sign(door.position.x);
   const char=fire.panels.reduce((n,b)=>n+(b.side===side?b.burn||0:0),0);
   door.children[0].material.color.setScalar(1-Math.min(.78,char*.025))
  }
  light.intensity=fire.heat*(23+4*Math.sin(17*t));
  for(const p of fire.shafts){
   const b=p.target,a=p.stuck&&b.side?hinge(b):0;
   const x=b.side?b.side*site.gap+(p.x-b.side*site.gap)*Math.cos(a):p.x;
   const z=a?p.z-(p.x-b.side*site.gap)*Math.sin(a):p.z;
   dir.set(p.vx,p.vy,p.vz).normalize().applyAxisAngle(up,a);
   dummy.position.set(x,p.y,z).addScaledVector(dir,-.46);
   dummy.scale.set(1,.92,1);dummy.quaternion.setFromUnitVectors(up,dir);dummy.updateMatrix();
   shafts.setMatrixAt(shafts.count,dummy.matrix);shafts.setColorAt(shafts.count++,color.setHex(0x573519));
   dummy.quaternion.copy(cam.quaternion);
   for(let i=0;i<(p.stuck?1:5);i++)spark(glow,x-dir.x*i*.16,p.y-dir.y*i*.16,z-dir.z*i*.16,.44,.53,0xff9919,2-i*.44)
  }
  dummy.quaternion.copy(cam.quaternion);
  for(const b of fire.fuel)if(b.heat&&!b.loose){
   const a=b.side?hinge(b):0,dx=b.side?b.x-b.side*site.gap:0;
   const x=b.x+dx*(Math.cos(a)-1),z=b.z-dx*Math.sin(a)+.26;
   for(let j=0;j<12;j++){
    const f=(t*(.98+j*.021)+j*.618+Math.abs(b.x))%1;
    const k=b.heat*(1-f),y=b.y-.44+f*b.heat*3;
    const drift=.28*Math.sin(9*j+b.x+t*4)+f*.26;
    spark(glow,x+drift,y,z,.32+k,1.85*k,f<.27?0xffbd32:0xff4609,k*1.65);
    if(j<4)spark(smoke,x+drift+f*1.7,y+1+f*3,z,(1+f*2)*b.heat,(1+f*2)*b.heat,0x433b37,1)
   }
  }
  for(const e of fire.embers){
   const {from:a,to:b,t}=e;
   for(let j=0;j<7;j++){
    const u=Math.max(0,t-.018*j);
    spark(glow,a.x+(b.x-a.x)*u+.19*Math.sin(50*u),a.y+(b.y-a.y)*u+41*u*(1-u),
     a.z+(b.z-a.z)*u,.41,.57,0xff8322,2-j*.24)
   }
  }
  for(const b of fire.houses)if(b.burn){
   b.mesh.material.color.setScalar(Math.max(.25,1-b.burn*.059));
   if(!b.heat)continue;
   for(let j=0;j<28;j++){
    const f=(j*.618+t*(.84+.012*j))%1,k=b.heat*(1-f);
    const x=b.x+Math.sin(j*58+b.z)*b.w*.34+f*.73,z=b.z+Math.cos(j*19)*b.d*.31;
    const y=b.y*(.95+f*.48)+f*3;
    spark(glow,x,y,z,k*2.7,5*k,f<.4?0xffba31:0xff4409,k*2.4);
    if(j<9)spark(smoke,x+f*2,y+1+f*6,z,4*b.heat,5*b.heat,0x46413b,1)
   }
  }
  for(const m of [glow,smoke,shafts]){
   m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 sim.draw=cam=>{
  burn(cam);
  for(const {arm,sign} of arms){
   const age=sim.clock-sim.lastLaunch;
   arm.rotation.x=sign===sim.side?-1.37+1.63*Math.min(1,age/2):.26
  }
  blocks.count=rocks.count=0;
  for(const b of site.masonry)draw(blocks,b);
  for(const b of sim.bodies){
   if(b.chip||b.core)draw(blocks,b);
   if(b.rock)draw(rocks,b)
  }
  for(const b of sim.shots)draw(rocks,{...b,w:b.r*2,h:b.r*2,d:b.r*2});
  for(const m of [blocks,rocks]){
   m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.boundingSphere=null
  }
 };
 sim.target=ray=>{
  const walls=site.sections.filter(s=>!s.destroyed&&s.mesh.visible);
  const hit=ray.intersectObjects([blocks,...walls.map(s=>s.mesh)],false)[0];
  if(!hit)return false;
  const s=hit.object===blocks?site.masonry[hit.instanceId]?.section:walls.find(v=>v.mesh===hit.object);
  return sim.lock(s)
 };
 return sim
}
