import {gait,reins} from './traffic3d.js';
import {present} from './brush3d.js';
import {lighting} from './light3d.js';
import {seatRider,travelPhase,skyEffects} from './qmodels.js';
import {now as weather} from './weather.js';
import * as T from 'three';
import {outlawGear} from './patrols3d.js';
import {S} from './state.js';
import {begin,finish,tree,conifer,boulder,box,tube,person,animal,stride,horse,lantern} from './qmodels.js';
import {dispose} from './qmodels.js';

// Render into the existing battle card. Combat timing, damage, missiles,
// camera shake, modal buttons and victory text stay with the simulation.
let renderer,active,failed=false;
const rad=Math.PI/180;
const role=u=>u.hero?(S.path==='wen'?6:S.path==='wu'?13:12):/bandit/.test(u.k)?8:u.k==='escort'?10:/^jin/.test(u.k)?19:u.side?18:13;
const SIN=.61;
// The open field: ground for the season and the land you stand on, a tree line and rocks behind, brush at the edges.
// Positions are the simulation's own field units; at() turns them into world space.
// Soft-edged patches of earth and turf, laid just above the ground.
let blot;
function patches(scene,soil){
 if(!blot){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,6,64,64,63);
  g.addColorStop(0,'#fff');g.addColorStop(.45,'#ffffffb8');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128);
  blot=new T.CanvasTexture(c)
 }
 soil.forEach(([x,z,r,color,opacity],i)=>{
  const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2.2),new T.MeshLambertMaterial({map:blot,color,transparent:true,opacity,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.rotation.z=i;m.position.set(x,.08+i*.004,z);m.renderOrder=-1;scene.add(m)
 })
}
function meadowField(cv,{w,h,top,season=0,land=''}){
 const winter=season===3,steppe='NP'.includes(land||'-'),hill='HmM'.includes(land||'-'),wood=land==='F';
 const ground=winter?0xd3dad6:steppe?0xb9a561:season===2?0xa39a4c:hill?0x8f9d59:0x86a24b;
 const [tuft,pale,dirt]=winter?[0x9aa58f,0xe9eeea,0xb3aea0]:steppe?[0x9c8a45,0xcdbb78,0xa58b56]:season===2?[0x7c7a34,0xc0a951,0x96794a]:[0x567d32,0xa5bb58,0xa08a55];
 const at=(x,y)=>[x-w/2,(y-h/2)/SIN];
 let seed=7;const r=(a,b)=>{seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647};
 box(0,-6,0,w*2.4,6,h*4,ground);
 const soil=[];
 // trampled earth where the lines will meet, and lighter turf around it
 for(let i=0;i<34;i++){
  const near=i<14,[x,z]=at(near?w/2+r(-130,130):r(0,w),near?r(top+45,h-25):r(top,h)),R=near?r(16,38):r(20,52);
  soil.push([x,z,R*1.5,near?dirt:i%2?pale:tuft,near?.62:.34])
 }
 for(let i=0;i<330;i++){
  const [x,z]=at(r(-40,w+40),r(top-30,h+20)),k=r(3.5,7.5),c=i%3?tuft:pale;
  for(let a=-1;a<=1;a++)tube([x+a*1.3,0,z],[x+a*k*.42,k,z+a*.7],.72,c,3,.12)
 }
 const crop=(x,y,s)=>{const [u,v]=at(x,y);
  if(winter||hill&&r(0,1)<.7||r(0,1)<.38)conifer(u,-1,v,s*1.12,winter,true);
  else tree(u,-1,v,s,season===2?4:season===0&&r(0,1)<.2?1:0)};
 for(let i=0,n=wood?26:steppe?9:18;i<n;i++)crop((i+.5)*w/n+r(-13,13),top-r(4,34),r(58,86));
 for(let i=0;i<(steppe?3:wood?9:5);i++){crop(r(-22,38),r(top+20,h-10),r(52,70));crop(w-r(-22,38),r(top+20,h-10),r(52,70))}
 for(let i=0,n=hill?17:7;i<n;i++){
  const [x,z]=at(r(0,w),i%4?top-r(-8,38):r(h-18,h+8)),k=hill?r(15,34):r(6,14);
  boulder(x,k*.3,z,k,k*.86,k*.75,winter?0xb5bab6:i%2?0x8d8b7a:0x757a6a)
 }
 // each side plants its colours at the back of its line
 for(const s of [-1,1]){
  const [x,z]=at(s<0?46:w-46,top+16);
  tube([x,0,z],[x,86,z],1.5,0x543320,8);
  box(x-s*15,50,z,28,33,1,s<0?0xb62e1f:0x2a3440);box(x-s*15,49,z+.2,28,2.4,1.2,0xe3b750);
  tube([x,86,z],[x,93,z],2.3,0xe3b750,7,.2)
 }
 return soil
}
function arena(cv,duel,field){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-cv.width/2,cv.width/2,cv.height/2,-cv.height/2,.1,2400);
 const density=duel?2:1;
 renderer.setSize(cv.width*density,cv.height*density,false);
 const light=new T.DirectionalLight(0xffedd0,2.1);
 const sky=new T.HemisphereLight(0xfff1d1,0xabb4bb,1.7);
 light.position.set(-12,23,14);scene.add(light,sky);
 const illuminate=lighting(scene,light,sky,'battle'),particles=skyEffects(scene);
 scene.userData.pixelHeight=cv.height*density;
 const sin=duel?.43:SIN;
 const W=duel?cv.width:field.w,H=duel?cv.height:field.h;
 begin(746);
 if(duel){
  box(0,-4,0,900,4,800,0xb9976a);
  for(let i=-6;i<=6;i++)for(let j=-2;j<6;j++)box(i*22,0,j*22,21.72,.24,21.72,(i+j)%2?0xd6b680:0xdabc8b);
  box(0,0,-56,288,108,8,0x883421);
  for(let i=-3;i<=3;i++){
   box(41*i,0,-49,36,50,9,0x542e24);
   for(let j=-3;j<=3;j++)box(41*i+j*4,12,-44,1.95,29,2,0xd98d38);
   lantern(41*i,32,-37,4)
  }
 }else patches(scene,meadowField(cv,field));
 finish(scene,false);
 const models=new Map();
 function unit(u){
  const g=new T.Group();scene.add(g);
  if(!duel){
   // blue under your men, gold under you, red under the enemy
   const base=new T.Mesh(new T.RingGeometry(u.horse||u.beast?.46:.33,u.horse||u.beast?.56:.42,22),new T.MeshBasicMaterial({color:u.hero?0xffd034:u.side?0xd23a26:0x3f8fe0,transparent:true,opacity:u.hero?1:.82}));
   base.rotation.x=-Math.PI/2;base.position.y=.03;g.add(base);g.userData.base=base
  }
  const shade=new T.Mesh(new T.CircleGeometry(.32,12),new T.MeshBasicMaterial({color:0x341c11,transparent:true,opacity:.29}));
  shade.rotation.x=-Math.PI/2;shade.position.y=.018;g.add(shade);
  const pivot=new T.Group();g.add(pivot);
  const mount=u.horse?horse(pivot,u.side):null;
  let a,weapon,beast;
  if(u.beast){
   beast=animal(pivot,u.k);
   pivot.scale.setScalar(u.k==='bear'?1.74:u.k==='tiger'?1.57:u.k==='boar'?1.42:1.28)
  }
  else{
   a=person(pivot,duel?(u.side?3:10):role(u),0,0,0,1.22,u.bow);
   if(mount)seatRider(a);
   if(duel&&['staff','sabre','spear'].includes(u.weapon)){
    weapon=new T.Group();a.arms[1].add(weapon);weapon.position.set(.055,-.21,.04);
    const blade=u.weapon==='sabre';
    tube([0,-.18,0],[0,blade?.54:.83,0],blade?.044:.025,blade?0xc2d5dc:0x854525);
    if(u.weapon==='spear')tube([0,.83,0],[0,1.08,0],.058,0xd3dfea,6,.002);
    finish(weapon)
   }
   if(!duel&&/bandit/.test(u.k))outlawGear(a,!u.bow);
   if(u.hero){tube([0,1.66,0],[0,1.42,0],.13,0xffcd20,8,.004);finish(a.root)}
  }
  const m={g,pivot,a,weapon,mount,beast};models.set(u,m);return m
 }
 return {cv,scene,draw(units,now,scale,view){
  // view is the part of the field on screen: left edge, top edge and width in field units
  const vw=view?view.w:W,vh=vw*cv.height/cv.width,cx=view?view.x+vw/2-W/2:0,cz=view?(view.y+vh/2-H/2)/sin:0;
  Object.assign(cam,{left:-vw/2,right:vw/2,top:vh/2,bottom:-vh/2});
  cam.position.set(cx,1100*sin,cz+1100*Math.sqrt(1-sin*sin));cam.lookAt(cx,0,cz);cam.updateProjectionMatrix();
  for(const u of units){
   const {g,pivot,a,weapon,mount,beast}=models.get(u)||unit(u);
   // the fallen sink out of the way of those still fighting
   const sunk=!duel&&u.st==='dead'?Math.max(0,u.t-1.6)*7:0;
   g.visible=u.st!=='gone'&&sunk<16;if(!g.visible)continue;
   const p=u.pose,walk=u.st==='walk'||u.st==='flee',step=walk?Math.sin(now*.019+u.ph):0;
   const attack=u.st==='atk'?Math.sin(Math.min(1,u.t/.48)*Math.PI):0;
   const win=u.st==='win'?Math.abs(Math.sin(now/170+u.ph)):0;
   const sz=duel?42:33*scale;
   g.position.set(u.x-W/2,.42+win*4-sunk+(p?.air||0),(u.y-H/2)/sin);
   if(g.userData.base)g.userData.base.visible=u.st!=='dead'&&!win;
   g.scale.setScalar(sz);g.rotation.y=u.face<0?Math.PI-.16:-.16;
   pivot.rotation.z=u.st==='dead'?Math.min(1,u.t*3)*1.55:mount||beast?0:u.st==='hit'?.28:-attack*.25;
   const rig=mount||beast;
   if(rig){
    const distance=Math.hypot(u.x-(rig.x??u.x),(u.y-(rig.y??u.y))/sin)/(sz*pivot.scale.x);
    rig.x=u.x;rig.y=u.y;
    rig.phase=(rig.phase??u.ph??0)+(walk?travelPhase(rig,distance,!!mount):0)
   }
   if(beast){
    // ease in and out of the stride, so the legs do not jump when it stops to strike
    rig.pace=(rig.pace||0)+((walk?1:0)-(rig.pace||0))*(1-Math.exp(-Math.min(.1,Math.max(0,(now-(rig.at??now))*.001))*12));rig.at=now;
    stride(beast,now*.001,rig.phase,rig.pace);
    beast.head.rotation.z+=attack*.26
   }
   if(!a)continue;
   a.body.rotation.z=p?-p.lean*rad:0;
   for(let i=0;i<2;i++){
    a.legs[i].rotation.z=p?(i?p.hF:p.hB)*rad:mount?.84:step*(i?-.44:.44);
    a.arms[i].rotation.z=p?(i?p.sF:p.sB)*rad:win?2.6:attack*1.68+step*(i?.47:-.47)
   }
   if(weapon)weapon.rotation.z=(p.w-180-p.sF+p.lean)*rad;
   if(mount){
    a.root.position.y=.759+gait(mount,rig.phase,walk?1:0,now*.001,true);
    a.body.rotation.z=-.09-attack*.22;
    a.arms[0].rotation.z=1.11;
    reins(mount,a)
   }
  }
  illuminate(now,cam,duel?42:24);particles(now,weather(),cx,cz,duel?151:vw*.55,duel?13:19);
  present(renderer,scene,cam)
 }}
}
export function paintFight(ctx,units,now,scale=1,duel=false,field=null,view=null){
 if(failed)return false;
 try{
  if(!renderer){
   renderer=new T.WebGLRenderer({antialias:true});
   // If the graphics card drops this picture, the next frame starts again with a new one.
   renderer.domElement.addEventListener('webglcontextlost',()=>{renderer=active=null},{once:true})
  }
  const cv=ctx.canvas;
  if(active?.cv!==cv){
   if(active)dispose(active.scene);
   active=arena(cv,duel,field);
   const observer=new MutationObserver(()=>{
    if(cv.isConnected)return;
    observer.disconnect();if(active?.cv===cv){dispose(active.scene);active=null}
   });
   observer.observe(document.body,{childList:true,subtree:true})
  }
  active.draw(units,now,scale,view);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.drawImage(renderer.domElement,0,0,cv.width,cv.height);ctx.restore();return true
 }catch(e){failed=true;console.error('Battle renderer',e);return false}
}
