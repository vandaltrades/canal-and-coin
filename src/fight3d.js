import {gait,reins} from './traffic3d.js';
import {present} from './brush3d.js';
import {lighting} from './light3d.js';
import {seatRider,travelPhase,skyEffects} from './qmodels.js';
import {now as weather} from './weather.js';
import * as T from 'three';
import {begin,finish,tree,box,tube,person,animal,stride,horse,lantern} from './qmodels.js';
import {dispose} from './qmodels.js';

// Fit the full battlefield around the original simulation coordinates. Combat timing, damage, missiles,
// camera shake, modal buttons and victory text stay with the simulation.
let renderer,active,failed=false;
const rad=Math.PI/180;
function arena(canvas,duel){
 const cv=duel?canvas:{width:canvas.width/2,height:canvas.height/2};
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-cv.width/2,cv.width/2,cv.height/2,-cv.height/2,.1,1800);
 renderer.setSize(cv.width*2,cv.height*2,false);
 const light=new T.DirectionalLight(0xffedd0,2.1);
 const sky=new T.HemisphereLight(0xfff1d1,0xabb4bb,1.7);
 light.position.set(-12,23,14);scene.add(light,sky);
 const illuminate=lighting(scene,light,sky,'battle'),particles=skyEffects(scene);
 scene.userData.pixelHeight=cv.height*2;
 const sin=duel?.43:.61;
 cam.position.set(0,850*sin,850*Math.sqrt(1-sin*sin));cam.lookAt(0,0,0);
 begin(746);
 box(0,-4,0,900,4,800,duel?0xb9976a:0x98ad55);
 if(duel){
  for(let i=-6;i<=6;i++)for(let j=-2;j<6;j++)box(i*22,0,j*22,21.72,.24,21.72,(i+j)%2?0xd6b680:0xdabc8b);
  box(0,0,-56,288,108,8,0x883421);
  for(let i=-3;i<=3;i++){
   box(41*i,0,-49,36,50,9,0x542e24);
   for(let j=-3;j<=3;j++)box(41*i+j*4,12,-44,1.95,29,2,0xd98d38);
   lantern(41*i,32,-37,4)
  }
 }else{
  for(let i=-12;i<=12;i++){
   tree(i*26,0,-155-Math.abs(i%3)*14,31+Math.abs(i%4)*8,2);
   for(let j=-5;j<=6;j++)box(i*24+j%3*8,.02,j*34+i%5*4,5+i%5,.12,1,(i+j)%2?0xbac364:0x7e9e4e)
  }
  for(const s of [-1,1]){
   box(253*s,0,-100,2,91,2,0x543320);
   box(241*s,48,-100,24,39,1,s>0?0x2a445a:0xb62e1f);
   box(241*s,55,-99,12,21,1,0xe3b750)
  }
 }
 finish(scene,false);
 const models=new Map();
 function unit(u){
  const g=new T.Group();scene.add(g);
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
   a=person(pivot,duel?(u.side?3:10):u.hero?12:u.k==='bandit'?8:u.side?18:13,0,0,0,1.22,u.bow);
   if(mount)seatRider(a);
   if(duel&&['staff','sabre','spear'].includes(u.weapon)){
    weapon=new T.Group();a.arms[1].add(weapon);weapon.position.set(.055,-.21,.04);
    const blade=u.weapon==='sabre';
    tube([0,-.18,0],[0,blade?.54:.83,0],blade?.044:.025,blade?0xc2d5dc:0x854525);
    if(u.weapon==='spear')tube([0,.83,0],[0,1.08,0],.058,0xd3dfea,6,.002);
    finish(weapon)
   }
   if(u.hero){box(0,1.43,0,.18,.065,.18,0xffcd20);finish(a.root)}
  }
  const m={g,pivot,a,weapon,mount,beast};models.set(u,m);return m
 }
 return {cv:canvas,scene,draw(units,now,scale){
  for(const u of units){
   const {g,pivot,a,weapon,mount,beast}=models.get(u)||unit(u);
   g.visible=u.st!=='gone';if(!g.visible)continue;
   const p=u.pose,walk=u.st==='walk'||u.st==='flee',step=walk?Math.sin(now*.019+u.ph):0;
   const attack=u.st==='atk'?Math.sin(Math.min(1,u.t/.48)*Math.PI):0;
   const win=u.st==='win'?Math.abs(Math.sin(now/170+u.ph)):0;
   const sz=duel?42:24*scale;
   g.position.set(u.x-cv.width/2,.42+win*4+(p?.air||0),(u.y-(duel?cv.height/2:130))/sin);
   g.scale.setScalar(sz);g.rotation.y=u.face<0?Math.PI-.16:-.16;
   pivot.rotation.z=u.st==='dead'?Math.min(1,u.t*3)*1.55:mount||beast?0:u.st==='hit'?.28:-attack*.25;
   const rig=mount||beast;
   if(rig){
    const distance=Math.hypot(u.x-(rig.x??u.x),(u.y-(rig.y??u.y))/sin)/(sz*pivot.scale.x);
    rig.x=u.x;rig.y=u.y;
    rig.phase=(rig.phase??u.ph??0)+(walk?travelPhase(rig,distance,!!mount):0)
   }
   if(beast){
    stride(beast,now*.001,rig.phase,walk?1:0);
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
  illuminate(now,cam,duel?42:24);particles(now,weather(),0,0,duel?151:305,duel?13:19);
  present(renderer,scene,cam)
 }}
}
export function paintFight(ctx,units,now,scale=1,duel=false){
 if(failed)return false;
 try{
  renderer??=new T.WebGLRenderer({antialias:true});
  const cv=ctx.canvas;
  if(active?.cv!==cv){
   if(active)dispose(active.scene);
   active=arena(cv,duel);
   const observer=new MutationObserver(()=>{
    if(cv.isConnected)return;
    observer.disconnect();if(active?.cv===cv){dispose(active.scene);active=null}
   });
   observer.observe(document.body,{childList:true,subtree:true})
  }
  active.draw(units,now,scale);
  ctx.drawImage(renderer.domElement,0,duel?0:130-cv.height/4,cv.width/(duel?1:2),cv.height/(duel?1:2));return true
 }catch(e){failed=true;console.error('Battle renderer',e);return false}
}
