import {evacuation} from './evacuation.js';
import {census} from './cityRecovery.js';
import {damageKey,damageReport} from './siegeDamage.js';
import {siegeSurface,surfaceUV} from './siegeSurface.js';
import {battery} from './siegeBattery.js';
import {streetBattle} from './streetFight.js';
import {commandState,bindRoster} from './siegeOrders.js';
import {buildFront} from './siegeGround.js';
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import * as Q from './qmodels.js';
import {mounts} from './siegeCavalry.js';

// Chronicle playback and live command share the surveyed city and unit rigs.
export function siege(canvas,host,stats,complete){
const {box,tube,quad}=Q;
const {abs,sin,cos,max,min,PI}=Math;
let seed=72;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const noise=Array.from({length:65536},rnd),at=(i,j)=>noise[(i&255)+256*(j&255)];
const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),sat=t=>max(0,min(1,t));
function n(x,z){
 const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j);
 return mix(mix(at(i,j),at(i+1,j),u),mix(at(i,j+1),at(i+1,j+1),u),v)
}
const mountedHero=!!(stats.hero&&stats.cavalry>0);
const cavalry=Math.min(stats.men,(stats.cavalry||0)+Number(mountedHero)),foot=stats.men-cavalry;
const depth=Math.max(39,31+Math.ceil(foot/60)*.91,22+Math.ceil(cavalry/32)*2);
function height(x,z){
 if(z>0&&z<depth+4&&abs(x)<54)return -.065;
 if(z<0&&Math.abs(x)<165&&z>-172)return -.065;
 const d=smooth(sat((max(abs(x)-33,z-39,-z-40))/21));
 const hills=2+7*n(x*.068,z*.054)+2.3*n(x*.14,z*.099)+.65*n(x*.32,z*.26);
 return -.065+d*hills+smooth(sat((Math.hypot(x,z)-65)/55))*(38*n(x*.036,z*.04)+8*n(x*.11,z*.088)+3*n(x*.26,z*.197))+smooth(sat((z-8)/15))*(n(x*.096,z*.124)-.5)*.69
}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.16,350),r=new T.WebGLRenderer({canvas,antialias:true});
r.setPixelRatio(min(devicePixelRatio,1.25));
function size(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight)}
size();window.addEventListener("resize",size);
const orbit=new OrbitControls(cam,r.domElement);orbit.maxPolarAngle=1.50;orbit.minDistance=4;orbit.maxDistance=155;orbit.enableDamping=true;
scene.background=new T.Color(0xefe0c2);scene.fog=new T.Fog(0xe6cfac,30,111);
const sun=new T.DirectionalLight(0xffdfac,2.35),sky=new T.HemisphereLight(0xe1edff,0xe5c198,1.35);
scene.add(sun,sky);sun.position.set(-42,41,35);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-49,right:49,top:50,bottom:-50,near:.5,far:164});
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.024;sun.shadow.bias=-.00016;sun.shadow.radius=2;
function batch(parent=scene){
 const m=Q.finish(parent);
 // Keep the town renderer's seasonal fog out of the replay camera.
 m.material.onBeforeCompile=()=>{};
 m.receiveShadow=m.castShadow=true;
 return m
}
function group(parent=scene){const g=new T.Group();parent.add(g);return g}
function instances(model,poses,shadow=true){
 const m=new T.InstancedMesh(model.geometry,model.material,poses.length);
 const dummy=new T.Object3D();
 poses.forEach(([x,y,z,scale=1,yaw=0],i)=>{dummy.position.set(x,y,z);dummy.rotation.y=yaw;dummy.scale.setScalar(scale);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});
 m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m
}
const land=new T.PlaneGeometry(352,Math.max(352,depth*2+40),222,Math.max(222,Math.ceil(depth*1.3)));land.rotateX(-PI/2);
const position=land.attributes.position,colors=[];
for(let i=0;i<position.count;i++){
 const x=position.getX(i),z=position.getZ(i),y=height(x,z);position.setY(i,y);
 let c=new T.Color(0x708044).lerp(new T.Color(0xcabb67),n(x*.093,z*.079)*.86+.12*rnd());
 c.lerp(new T.Color(0x555941),sat(y/10)).lerp(new T.Color(0x725d4d),sat((y-11)/17));
 const road=min(abs(x+max(0,z-31)*.27*sin(z*.11)),abs(z-4)*1.5);
 c.lerp(new T.Color(0xc3a477),z<0&&abs(x)<34?1:smooth(sat((3.4-road+n(z,x)*1.25)/1.75)));
 if(z>0&&z<38){
  const rut=abs(abs(x+max(0,z-31)*.27*sin(z*.11))-1.42);
  c.lerp(new T.Color(0x806044),.46*sat(1-rut)*(.35+.65*n(z,x)))
 }
 c.multiplyScalar(.66+.48*n(.42*x,.39*z)+.24*rnd());colors.push(c.r,c.g,c.b)
}
land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals();
const tex=siegeSurface(canvasTex);
surfaceUV(land,12);
const earth=new T.Mesh(land,new T.MeshLambertMaterial({vertexColors:true,map:tex}));earth.receiveShadow=true;scene.add(earth);
Q.begin(51);
for(let i=0;i<14900;i++){
 const x=(rnd()-.5)*110,z=6+rnd()*76;if(abs(x)<3.1)continue;
 const y=height(x,z)-.018,h=.045+rnd()*.136,w=.02+rnd()*.046;
 quad([x-w,y,z],[x+w,y,z],[x+.055,y+h,z+.02],[x+.041,y+h,z+.02],rnd()<.45?0x8b9244:0xd5bc69)
}
batch().castShadow=false;
for(let k=0;k<6;k++){
 const tmp=group();Q.begin(18+k);if(k<4)Q.conifer(0,0,0,1,false,true);else Q.tree(0,0,0,1,k===4?4:0);
 const model=batch(tmp);scene.remove(tmp);const poses=[];
 for(let i=0;i<(k<4?116:36);i++){
  const x=(rnd()-.5)*175,z=-78+170*rnd();
  if(z<0||abs(x)<54&&z<depth+4||n(x*.073,z*.076)<.47)continue;
  poses.push([x,height(x,z)-.18,z,1.5+rnd()*3.48,rnd()*6])
 }
 instances(model,poses)
}
const red=0x98382a,deep=0x56201b,tile=0x255d71,gold=0xeeb653,timber=0x5d3221;
const block=box;
const site=buildFront(stats.site,stats.gate||0,group,batch);
const {gap,deck}=site;
const paving=site.paving;
if(paving){
 surfaceUV(paving.geometry,12.8);
 paving.material.map=siegeSurface(canvasTex,true);
 paving.material.needsUpdate=true
}
const doors=[];
for(let s of [-1,1]){
 const door=group();door.position.set(gap*s,0,1.59);
 block(-gap*.5*s,0,0,gap,3.5,.19,red);
 for(let y=.27;y<3.51;y+=.59)for(let x=.19;x<gap;x+=.435)block(-x*s,y,.111,.067,.067,.061,gold);
 for(let y of [.22,1.74,3.28])block(-gap*.5*s,y,0,gap,.14,.24,deep);
 batch(door);doors.push(door)
}
function canvasTex(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'),w,h);
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
const flags=[],pickables=[];
function selectable(m,label){m.userData.label=label;pickables.push(m)}
function standard(x,y,z,size,style=0,wall=false){
 const width=1.06*size,height=(wall?3:1.62)*size;
 const cloth=new T.PlaneGeometry(width,height,9,12);
 const t=canvasTex(160,wall?432:240,(c,w,h)=>{
  c.fillStyle=['#992723','#273951','#753222'][style];c.fillRect(0,0,w,h);
  c.strokeStyle='#e5b759';c.lineWidth=5;c.strokeRect(9,9,w-18,h-25);
  c.lineWidth=2;c.strokeRect(17,16,w-34,h-39);
  c.translate(w/2,h*.48);c.rotate(PI/4);c.fillStyle='#efc36b';c.fillRect(-40,-40,80,80);
  c.fillStyle='#342b25';c.fillRect(-28,-28,56,56);c.fillStyle='#f8da8d';c.fillRect(-14,-14,28,28);
 });
 const m=new T.Mesh(cloth,new T.MeshLambertMaterial({map:t,side:T.DoubleSide}));
 m.position.set(x,y-height*.5,z);m.castShadow=true;scene.add(m);flags.push([m,x,size]);
 tube([x-width*.6,y+.035,z],[x+width*.6,y+.035,z],.042*size,timber);
 if(!wall)tube([x,y-3.05*size,z],[x,y+.16*size,z],.034*size,timber);
 else{
  tube([x,y-.11,z-.74],[x,y+.11,z],.078,timber);
  m.userData.support=batch()
 }
 selectable(m,wall?'Gate standard':'Unit standard')
}
for(const s of [-1,1])standard((gap+1.39)*s,4.57,2.18,.94,1,true);
for(const x of site.lanes)standard(x+1.15,deck+.48,1.72,.77,1,true);



// Shared meshes keep a large formation down to a few draw calls per side.
const positions=site.lanes.length?site.lanes:[-5,5];
const ranks=[],formations=[],dummy=new T.Object3D();
function soldiers(side,total,loss){
 const g=group();scene.remove(g);
 const coat=side?0x24466d:0xb62115;
 const count=total;
 if(!count)return;
 function part(){
  const src=batch(g),m=new T.InstancedMesh(src.geometry,src.material,count);
  m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return m
 }
 tube([0,.305,0],[0,.63,0],.21,coat,10,.143);
 tube([0,.59,0],[0,.855,0],.158,0x34323b,10,.195);
 tube([0,.553,0],[0,.61,0],.176,0xa67437,9);
 tube([0,.778,0],[0,1.047,0],.161,0xe8ab70,10,.19);
 for(const s of [-1,1]){
  block(.074*s,.938,.16,.031,.043,.021,0x312024);
  tube([.17*s,.822,0],[.198*s,.613,.137],.077,coat,7,.064);
  tube([.175*s,.803,0],[.175*s,.876,0],.092,0x45404a,7,.061)
 }
 tube([0,1.003,0],[0,1.166,0],.226,0x29303c,10,.097);
 tube([0,1.005,0],[0,1.041,0],.231,gold,10);
 tube([0,1.139,0],[0,1.294,-.125],.077,coat,6,.012);
 tube([-.146,.649,.126],[-.146,.649,.207],.186,deep,10);
 tube([-.146,.649,.208],[-.146,.649,.228],.147,coat,10);
 tube([-.146,.649,.229],[-.146,.649,.249],.052,gold,6);
 const body=part();selectable(body,side?'Wall guard':'Assault infantry');
 tube([0,-.443,0],[0,1.017,0],.019,timber,5);
 tube([0,1.017,0],[0,1.239,0],.053,0xe1dbc5,5,.002);
 tube([0,.927,0],[0,1.006,0],.047,coat,6,.024);
 const spear=part(),feet=[];
 for(let j=0;j<2;j++){
  tube([0,-.38,0],[0,0,0],.064,0x35242a,6,.079);
  block(0,-.424,.027,.126,.085,.184,0x201b1b);feet.push(part())
 }
 body.units=[];formations.push([body,spear,...feet]);
 // At formation scale one silhouette replaces four joint draws.
 tube([0,.13,0],[0,.84,0],.18,coat,6,.21);
 tube([0,.84,0],[0,1.04,0],.16,0xd59a66,6);
 tube([0,1.04,0],[0,1.22,0],.21,0x29303c,6,.08);
 tube([.19,.21,.14],[.19,1.86,.26],.022,timber,4);
 const far=part();far.units=[];far.castShadow=false;formations.push([far]);
 selectable(far,body.userData.label);
 const lanes=positions.slice(0,count>100?6:count>36?4:2);
 const victims=Math.round(count*loss/total);
 for(let i=0;i<count;i++){
  const lane=i%lanes.length,row=Math.floor(i/lanes.length),x=lanes[lane],file=row%5-2,line=Math.floor(row/5);
  const inGate=lane<2&&row%3===0&&file!==0;
  const order=Math.floor(row/3);
  const hit=Math.floor((i+1)*victims/count)>Math.floor(i*victims/count);
  const fall=stats.live?Infinity:hit?9+6*rnd():99;
  const rear=!side&&i>=lanes.length*50;
  const j=i-lanes.length*50;
  const startX=rear?(j%60-29.5)*.8:x+file*.64;
  const startZ=rear?24+Math.floor(j/60)*.9:15+line*.896;
  ranks.push({far,rear,startX,startZ,hero:!mountedHero&&!side&&stats.hero&&i===0,cohort:rear?(startX<-4?0:startX>4?2:1):inGate?1:x<0?0:2,threshold:(i*.618033989+.34)%1,body,spear,feet,i,side,fall,inGate,x,line,file,order,row,lane,phase:rnd()*6})
 }
}
const horses=mounts(scene,cavalry,selectable);
soldiers(0,foot,stats.lost);
for(let i=0;i<cavalry;i++){
 const sign=i%2?1:-1,row=Math.floor(i/32),x=sign*(26+(Math.floor(i/2)%16)*1.38);
 ranks.push({mounted:true,hero:mountedHero&&i===0,i,side:0,cohort:sign<0?0:2,x,row,phase:rnd()*6,stride:rnd()*6,
  threshold:(i*.618033989+.58)%1,fall:stats.live?Infinity:99})
}
soldiers(1,stats.foe,Math.round(stats.foe*(stats.win?.68:.16)));
const casualties=bindRoster(ranks,stats.roster);
site.depth=depth;
for(let i=-3;i<=3;i++){
 const x=i*3.8,z=depth+2+abs(i)*.9,y=height(x,z);
 tube([x,y,z],[x,y+1.26,z],1.58,0xddd2ad,12,1.48);
 tube([x,y+1.26,z],[x,y+2.32,z],1.78,0xd2b680,12,.12);
 tube([x,y+1.18,z],[x,y+1.31,z],1.59,0x552f28,12);
 block(x,y,z-1.47,.74,1.13,.15,0x473027)
}
const lanes=positions.slice(0,stats.men>100?6:stats.men>36?4:2);
for(const x of lanes)standard(x,height(x,22)+3.55,22,1.26,0);
batch();
const ladders=lanes.map(x=>{
 const g=group();
 for(const s of [-1,1])tube([s*.414,0,0],[s*.414,6.65,0],.068,0x7c421d,7);
 for(let i=0;i<18;i++)tube([-.44,.22+i*.36,0],[.44,.22+i*.36,0],.045,0xbb7735,6);
 selectable(batch(g),'Scaling ladder');g.position.x=x;g.scale.y=(deck+1.07)/6.05;
 return g
});
const ram=group();
for(const s of [-1,1]){
 block(s*.663,.399,0,.17,.26,3.61,timber);
 for(const z of [-1.22,1.22]){
  tube([s*.66,.39,z],[s*.91,.39,z],.385,deep,12);
  tube([s*.96,.39,z],[s*.89,.39,z],.117,gold,8);
  tube([s*.66,.53,z],[0,1.89,z],.08,timber,8)
 }
}
tube([0,1.82,-1.73],[0,1.82,1.73],.131,timber,8);
selectable(batch(ram),'Battering ram');
const log=group(ram);
tube([0,1.02,-2.76],[0,1.02,1.95],.276,0x7c4221,12);
tube([0,1.02,-2.82],[0,1.02,-2.32],.299,0x36373b,12);
for(let z of [-1.18,1.18])tube([0,1.02,z],[0,1.82,z],.047,deep,6);
batch(log);
const arrows=[];
for(let i=0;i<min(48,stats.foe);i++){
 const g=group();tube([0,0,0],[0,0,.78],.021,0x241813,4);tube([0,0,.78],[0,0,.98],.043,0xddd7cd,4,.002);
 batch(g);arrows.push([g,rnd(),lanes[i%lanes.length],rnd()*6])
}
const haze=canvasTex(256,128,c=>{
 const grad=c.createRadialGradient(128,64,0,128,64,64);grad.addColorStop(0,'#ffdfa4');grad.addColorStop(1,'#ffdea000');c.fillStyle=grad;c.fillRect(0,0,256,128)
});
const dust=[];
for(let i=0;i<94;i++){
 const m=new T.Sprite(new T.SpriteMaterial({map:haze,opacity:.078+rnd()*.115,transparent:true,depthWrite:false}));
 const x=(rnd()-.5)*108,z=28+rnd()*48;m.position.set(x,height(x,z)+rnd()*1.6,z);m.scale.set(14+24*rnd(),1.4+4*rnd(),1);
 scene.add(m);dust.push([m,x])
}

const artillery=battery(scene,site,batch,height,doors,canvasTex);
const archers=ranks.filter(u=>!u.side&&!u.mounted&&(stats.roster?['archer','xbow','lxbow'].includes(u.kind):u.i<stats.arch));
let flaming=false;
const views=[[[15,11,29],[0,4.3,3]],[[34,66,45],[0,0,-29]],[[25,11,35],[0,2,16]],[[5,4.6,13],[0,3.4,2]]];
const controls=host.querySelector('.war-tools'),status=host.querySelector('.war-phase');
const live=stats.live?commandState(stats):null;
let selected=3,single=null,follow=false,watch=false,entered=false;
const field=live?(live.street=streetBattle(site,ranks,live,stats)):null;
const evac=field&&evacuation(scene,field.nav,site.targets);
for(const d of site.targets)selectable(d.mesh,d.name);
function ring(color,radius){
 const m=new T.Mesh(new T.RingGeometry(radius*.84,radius,36),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
 m.rotation.x=-PI/2;m.visible=false;scene.add(m);return m
}
const halo=ring(0x75ffff,.55),destination=ring(0xffce58,.86),objective=ring(0xffbf37,3.8);
const column=field?.column,rallyRing=ring(0x42f7cc,2.15);
const trail=group(),pennant=group(),targetRing=ring(0xff6633,2.45);
function redrawRoute(){
 for(const m of [...trail.children]){trail.remove(m);m.geometry.dispose();m.material.dispose()}

 for(const [x,z] of field.nav.route.filter((_,i)=>i%2===0))box(x,.04,z,.16,.025,.26,0xf4bd54);
 batch(trail)
}
if(field){
 const gate=site.gate;
 live.gate=live.wings[1].progress=stats.site.damage?.[damageKey('gate',gate.x,gate.z)]?.damage||0;
 redrawRoute();trail.visible=false;
 const clearWall=s=>{
  s.mesh.userData.destroyed=true;
  for(const [m,x] of flags)if(s.front&&m.userData.support&&Math.abs(x-s.x)<=s.w/2){
   m.visible=m.userData.support.visible=false
  }
  for(const g of ladders)if(s.front&&Math.abs(g.position.x-s.x)<s.w/2)g.visible=false;
 };
 artillery.onCollapse=s=>{
  clearWall(s);
  if(!field.nav.breach(live.gate<1)){
   if(!live.started)return;
   mark.textContent='Wall down · no clear street behind it';marked=performance.now()+3200;return
  }
  if(!field.started&&live.gate<1)live.breached=true;
  const route=field.nav.route;
  column.rallyPoint=route[Math.max(0,route.length-9)];
  rallyRing.position.set(column.rallyPoint[0],.12,column.rallyPoint[1]);
  redrawRoute()
 };
 const ruins=site.sections.filter(s=>s.destroyed);
 if(ruins.length){
  for(const s of ruins)clearWall(s);
  artillery.onCollapse(ruins[0])
 }
 tube([0,0,0],[0,2.1,0],.027,0x523621,6);
 box(.32,1.6,0,.64,.45,.05,0xffca46);batch(pennant);pennant.visible=false
}
function aim(x,z,y=29){
 orbit.target.set(x,0,z);cam.position.set(x,y,z+y*.53);orbit.update();
 scene.fog.near=y+16;scene.fog.far=y+120
}
function watchGroup(x,z){
 orbit.target.set(x,.6,z);
 cam.position.set(x,12,z-4.5);orbit.update();
 scene.fog.near=28;scene.fog.far=120
}
function orders(action,goal){
 if(action==='Withdraw'){live.issue(3,action);return}
 if(column.leader&&single===column.leader&&!goal){
  if(action==='Regroup'){rally();return}
  if(!field.started){live.issue(selected,action);return}
  single.goal=action==='Assault'||action==='Advance'?field.nav.objective:null;
  column.parked=false;return
 }
 if(!single&&!goal)live.issue(selected,action);
 if(!single&&goal&&field.started)live.issue(selected,action);
 field.order(selected,single,action,goal);
 if(!field.started)for(const u of ranks)if(!u.side&&!column.active(u)&&(single?single===u:selected===3||selected===u.cohort)){
  if(goal||single){
   if(u.py>.2)continue;
   u.manual=true;live.started=true;
   u.goal=goal|| (action==='Hold'||action==='Volley'?null:field.nav.field(action==='Regroup'?u.x:0,action==='Regroup'?17:3))
  }else u.manual=false
 }
 destination.visible=!!goal;
 if(goal)destination.position.set(goal.p[0],.18,goal.p[1])
}
const panel=document.createElement('div');
if(live){
 panel.className='orders';
 panel.innerHTML=`<style>
 .war-view .orders{position:absolute;left:14px;top:66px;background:#241a13ed;padding:13px;color:#fff1cf;border:1px solid #bb9556;width:213px;max-height:calc(100vh - 110px);overflow:auto;box-shadow:0 6px 28px #180c0859;font:14px/1.34 Georgia,serif}
 .orders strong{color:#ecc37c;letter-spacing:1.4px;font-size:11px}
 .orders .companies{display:grid;gap:4px;margin:8px 0}
 .war-view .orders button{padding:5px;font-size:13px}
 .orders .commands{display:grid;grid-template-columns:1fr 1fr;gap:4px}
 .orders .companies button{display:flex;justify-content:space-between}
 .orders .companies small{font:12px Georgia;color:#fff1cf}
 .orders .orders-help{margin:10px 0;color:#e1caab;font-size:13px}
 .orders progress{width:100%;height:8px;accent-color:#dca14d}
 .orders .readout{margin-top:10px}
 @media(max-height:640px),(max-width:790px){.war-view .orders{transform:scale(.78);transform-origin:top left;left:3px;top:44px}.orders .orders-help{display:none}}
 </style><strong>FIELD COMMAND</strong>
 <div class="companies">${['Left wing','Battering ram','Right wing','All troops'].map((v,i)=>'<button data-group="'+i+'">'+v+'<small></small></button>').join('')}</div>
 <div class="commands">${['Advance','Hold','Volley','Regroup','Assault','Withdraw'].map(v=>'<button data-order="'+v+'">'+v+'</button>').join('')}</div>
 <div class="commands"><button data-look="follow">Follow</button><button data-look="court">Court</button></div>
 <div class="commands"><button data-cycle>Foot · Q</button><button data-mount ${cavalry?'':'disabled'}>Ride · C</button></div>
 <div class="commands"><button data-lead ${cavalry?'':'disabled'}>Lead · L</button><button data-rally>Rally · G</button></div>
 <button data-fire style="width:100%" ${archers.length?'':'disabled'}>${archers.length?'Fire arrows · F':'No archers'}</button>
 <button data-escape hidden style="width:100%"></button>
 <div class="readout"></div><progress max="1" value="0"></progress>
 <div class="orders-help">Assault drives the ram. Shift-click a wall to bombard it until it falls. L leads cavalry. Steer with WASD or click a destination.</div>`;
 host.append(panel);
 host.querySelector('#btl-skip').hidden=true;
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b||live.result)return;
  if(b.hasAttribute('data-cycle'))cycle(false);
  if(b.hasAttribute('data-mount'))cycle(true);
  if(b.hasAttribute('data-lead'))leadRide();
  if(b.hasAttribute('data-rally'))rally();
  if(b.dataset.group!=null){single=null;selected=Number(b.dataset.group)}
  if(b.dataset.look)watch=false;
  if(b.dataset.look==='court'){follow=false;aim(...field.nav.objective.p,39)}
  if(b.dataset.look==='follow'){
   follow=true;const u=single||field.lead;if(u)aim(u.px,u.pz,25)
  }
  if(b.hasAttribute('data-fire'))toggleFire();
  if(b.hasAttribute('data-escape')&&evac.last){
   watch=!watch;follow=false;
   if(!watch){view(1);return}
   const u=evac.running.findLast(r=>r.delay<=0);
   const [x,z]=u?[u.x,u.z]:evac.last.door;
   watchGroup(x,z)
  }
  if(b.dataset.order)orders(b.dataset.order);
  updateOrders()
 };
}
function updateOrders(){
 const w=live.wings;
 const escape=panel.querySelector('[data-escape]');
 escape.hidden=!evac.total;
 if(evac.total)escape.textContent=(watch?'Leave view':'Civilians')+' · '+(evac.total-evac.dead)+' fleeing · '+evac.dead+' dead';
 panel.querySelectorAll('[data-group]').forEach((b,i)=>{
  b.classList.toggle('chosen',!single&&i===selected);
  b.querySelector('small').textContent=i===3?'':field.started?w[i].order:w[i].order+' · '+Math.floor(w[i].progress*100)+'%'
 });
 const inside=live.gate>=1||live.breached;
 const focus=artillery.focus,burning=artillery.fire.houses.filter(b=>b.heat>0).length;
 targetRing.visible=!!focus;
 if(focus)targetRing.position.set(focus.x,focus.h+.65,focus.z);
 panel.querySelector('progress').value=inside?live.inside:live.gate;
 panel.querySelector('[data-rally]').disabled=!column.leader;
 panel.querySelector('[data-lead]').textContent=column.leader?'Release · L':'Lead · L';
 const subject=column.leader&&single===column.leader?
 'Riders '+column.ready+'/'+column.total+' · '+Math.max(0,Math.ceil(single.hp*100/single.maxHp))+'% HP · '+(!inside?'Gate '+Math.floor(live.gate*100)+'%':column.parked?'Rallying · W to ride':Math.round(column.distance(single)*.95)+' m to court · '+column.breaks+' breaks'):single?(single.mounted?'Cavalry ':'Infantry ')+(single.i+1)+' · '+(single.drive?'Moving':single.command)+' · '+Math.ceil(single.hp*100/single.maxHp)+'% HP · WASD':'';
 panel.querySelector('.readout').textContent=subject||((inside?field.nav.court.name:'Gate damage')+' '+Math.floor(100*(inside?live.inside:live.gate))+'% · '+Math.floor(live.elapsed/60)+':'+String(Math.floor(live.elapsed)%60).padStart(2,'0'));
 status.textContent=live.result?.reason||(focus?'Wall damage '+Math.round(focus.damage*100)+'%':burning?'Buildings burning · '+burning:!live.started?'Choose an order':inside?(field.control?'Holding court '+Math.floor(field.control)+'/4s':'Street battle'):live.heat>.05?'Gate burning':live.pressure>.15?'Defenders suppressed':'Under fire')
}
controls.innerHTML=['Gate','City','Valley','Breach','Pause','1×'].map(v=>'<button type="button">'+v+'</button>').join('');
const buttons=Array.from(controls.children);
let paused=false,time=0,speed=1,start=performance.now(),auto=!live,frameId,ended=false;
function view(i){
 cam.position.fromArray(views[i][0]);orbit.target.fromArray(views[i][1]);orbit.update();
 scene.fog.near=[32,98,25,17][i];scene.fog.far=scene.fog.near+82;buttons.forEach((b,j)=>b.classList.toggle('chosen',j===i))
}
view(0);
if(live){cam.position.set(11,15,37);orbit.target.set(0,3.5,6);orbit.update()}
buttons.forEach((b,i)=>b.onclick=()=>{
 if(i<4){watch=false;follow=false;auto=false;view(i)}
 if(i===4){paused=!paused;b.textContent=paused?'Resume':'Pause'}
 if(i===5){speed=speed===1?2:1;b.textContent=speed+'×'}
});
orbit.addEventListener('start',()=>{watch=false;auto=false;follow=false});
const keys=new Set();
let driven=null;
function release(){
 if(driven){driven.drive=null;driven.walk=false;driven=null}
}
function toggleFire(){
 if(field.started||!archers.length)return;
 flaming=!flaming;
 if(flaming)live.started=true;
 panel.querySelector('[data-fire]').classList.toggle('chosen',flaming)
}
function leadRide(){
 blur();
 if(column.leader){column.release();single=null;follow=false;return}
 const rider=column.take(single);
 if(!rider)return;
 single=rider;follow=true;aim(single.px,single.pz,field.started?23:38)
}
function rally(){
 if(!column.leader)return;
 blur();single=column.leader;column.regroup();follow=true;aim(single.px,single.pz,27)
}
function cycle(mounted=foot===0){
 if(mounted&&column.leader)column.release();
 const pool=ranks.filter(u=>!!u.mounted===mounted&&!u.side&&u.fall===Infinity&&u.hp>0&&u.py<.2);
 if(!pool.length)return;
 single=pool[(pool.indexOf(single)+1)%pool.length];
 single.command??=live.wings[single.cohort].order;
 follow=true;aim(single.px,single.pz,14);updateOrders()
}
function keyboard(e){
 if(ended||!canvas.isConnected||e.ctrlKey||e.altKey||e.metaKey)return;
 if(!['KeyF','KeyL','KeyG','KeyC','KeyQ','KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.type==='keyup'){keys.delete(e.code);return}
 if(e.code==='KeyF'){if(!e.repeat)toggleFire();return}
 if(e.code==='KeyL'||e.code==='KeyG'){if(!e.repeat)(e.code==='KeyL'?leadRide:rally)();return}
 if(e.code==='KeyQ'||e.code==='KeyC'){if(!e.repeat)cycle(e.code==='KeyC');return}
 if(!single)single=column.leader;
 if(!single)cycle();
 keys.add(e.code)
}
function steer(){
 const key=(a,b)=>Number(keys.has(a)||keys.has(b));
 const right=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft');
 const up=key('KeyW','ArrowUp')-key('KeyS','ArrowDown');
 if(single!==driven||(!right&&!up))release();
 if(!single||(!right&&!up))return;
 const e=cam.matrixWorld.elements;
 field.drive(single,right*e[0]+up*e[2],right*e[2]-up*e[0]);
 driven=single;destination.visible=false
}
function blur(){keys.clear();release()}
function detach(){
 blur();
 window.removeEventListener('keydown',keyboard,true);window.removeEventListener('keyup',keyboard,true);
 window.removeEventListener('blur',blur)
}
if(live){
 window.addEventListener('keydown',keyboard,true);window.addEventListener('keyup',keyboard,true);
 window.addEventListener('blur',blur)
}
const ray=new T.Raycaster(),mark=host.querySelector('.war-unit');
let down,marked=0;
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>down=[e.clientX,e.clientY];
canvas.onpointerup=e=>{
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam);
 if(e.shiftKey&&live&&!live.result&&artillery.target(ray)){
  live.started=true;mark.textContent='Concentrating fire on this wall';marked=performance.now()+1600;return
 }
 const pick=ray.intersectObjects(pickables.filter(m=>m.visible),false).find(hit=>hit.object.material.opacity>.5&&hit.object.visible);
 const data=pick?.object.userData;
 if(live&&!ended){
  const hit=pick?.object.units?.[pick.instanceId];
  const unit=hit&&!hit.side?hit:null;
  if(field.started&&hit?.side){
   const foe=hit;
   if(foe&&foe.fall===Infinity){
    orders('Assault',field.nav.field(foe.px,foe.pz));
    for(const u of ranks)if(!u.side&&(single?single===u:selected===3||selected===u.cohort))u.focus=foe;
    mark.textContent='Engage guard '+(foe.i+1);marked=performance.now()+1700;return
   }
  }
  if(unit&&unit.fall===Infinity&&e.button===0){
   if(unit.mounted&&column.leader&&unit!==column.leader)column.release();
   single=unit;single.command??=live.wings[unit.cohort].order;updateOrders()
  }else if(e.button===2||single||data?.destination){
   const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
   if(p){
    const [x,z]=data?.destination||[p.x,p.z];
    if(!field.started&&z<2){mark.textContent='Breach the wall or gate first';marked=performance.now()+1700;return}
    orders('Advance',field.nav.field(x,z));mark.textContent=data?.label||'Move here';marked=performance.now()+1800;return
   }
  }
 }
 if(pick){mark.textContent=data.label;marked=performance.now()+1800}
};
const child=new T.Object3D(),mat=new T.Matrix4();
function put(mesh,i,x,y,z,angle){
 child.position.set(x,y,z);child.rotation.x=angle;child.updateMatrix();
 mesh.setMatrixAt(i,mat.multiplyMatrices(dummy.matrix,child.matrix))
}
const clip=new T.Frustum(),viewProjection=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),2);
function animate(t){
 cam.updateMatrixWorld();clip.setFromProjectionMatrix(viewProjection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 horses?.reset();
 for(const [body] of formations)body.units.length=0;
 let attackers=0,defenders=0;
 const advance=live?live.wings[1].advance:smooth(sat((t-1)/6));
 const breach=live?(live.gate>=1?smooth(sat(field.clock*1.5)):0):stats.win?smooth(sat((t-14)/1.4)):0;
 const retreat=live?sat(field.clock/3):smooth(sat((t-15)/5));
 const striking=live?live.wings[1].order==='Assault'&&advance>=.999&&live.gate<1:t>7&&t<14;
 for(const d of doors)d.rotation.y=-Math.sign(d.position.x)*1.52*breach;
 if(field?.started)ram.position.x=(live.breached?-5:7)*min(1,field.clock/1.5)
 ram.position.z=18-13.14*advance+(live?0:stats.win?-retreat*7:retreat*4);
 log.position.z=live?live.stroke:!striking?.16:.07+.68*cos((t-7)*PI*1.6);
 for(const [i,g] of ladders.entries()){
  const flank=live?.wings[g.position.x<0?0:2];
  const raised=live?smooth(sat((flank.advance-.74)/.26)):smooth(sat((t-5.2-.17*i)/2.18));
  g.position.set(lanes[i],.05+(1-raised)*.61,mix(19,4.32,flank?.advance??advance));
  g.rotation.x=mix(1.52,-Math.atan2(2.49,deck+.8),raised)
 }
 for(const u of ranks){
  if(live&&!u.hero&&!field.started&&u.threshold<(u.side?live.pressure*.32+live.inside*.42:live.wings[u.cohort].damage)&&!Number.isFinite(u.fall))u.fall=t;
  const {body,spear,feet,i,side,fall,inGate,x,line,file,order,row,lane,phase}=u;
  const dead=smooth(sat(((u.streetFall?live.elapsed:t)-fall)*2.9));
  const time=min(t,fall),a=smooth(sat((time-1-.16*line)/6));
  if(!Number.isFinite(fall)){if(side)defenders++;else attackers++}
  let X=u.startX,Z=u.startZ,Y=0,angle=PI,moving=false,climb=0;
  if(field?.started||u.manual){
   X=u.px;Z=u.pz;Y=u.py;angle=u.yaw;moving=u.walk&&!dead
  }else if(u.mounted){
   const wing=live?.wings[u.cohort],f=wing?.advance??advance;
   X=i?x:0;Z=i?17+row*2-f*11:13-f*4;moving=f>0&&f<1&&wing?.order!=='Hold'&&wing?.order!=='Volley'
  }else if(u.rear){
   const wing=live?.wings[u.cohort],f=wing?.advance??advance;
   Z-=f*9;moving=f>0&&f<1&&wing?.order!=='Hold'&&wing?.order!=='Volley'
  }else if(side){
   const wall=row<36&&row%3!==2;
   X=x+(Math.floor(row/3)%6-2.5)*.608+(row%3===1?.13:0);
   Z=wall?(row%3===0?1.045:.324)-Math.floor(row/18)*1.24:-3.8-Math.floor(order/6)*.83;
   Y=wall?deck+.04:0;angle=0;
   if(!wall){u.dry??=site.reserve(X,Z);[X,Z]=u.dry}
   if(wall&&stats.win&&fall===99){X+=Math.sign(x)*retreat*3;angle=Math.sign(x)*retreat*PI/2;moving=retreat>0}
  }else if(live){
   const wing=live.wings[u.cohort],f=wing.advance;
   moving=f>0&&f<1&&wing.order!=='Hold'&&wing.order!=='Volley';
   const fileX=inGate?Math.sign(x)*(1.34+.64*(order%3)):x+file*.58;
   X=mix(X,fileX,f);Z=mix(Z,4.54+line*.79,f);
   if(!inGate&&file===0){
    const waiting=sat(wing.progress*4.7-line*.86);
    climb=waiting*sat((f-.93)/.07);
    Z-=sat(climb*4)*line*.79+climb*2.49;
    Y=climb*(deck+.85);
    const over=sat((climb-.85)/.15);
    Z-=over*1.13;Y-=over*.84;X+=over*((line%4)-1.5)*.54;
    moving=moving||climb>0&&climb<1&&wing.order==='Assault';
    if(dead){Z+=1.55*dead;Y*=1-dead}
   }
   if(inGate&&live.inside>0){
    const rush=smooth(sat((live.inside-.07-order*.016)*1.55));
    X=mix(X,Math.sign(x)*Math.min(gap-.42,.69+.47*(order%3)),rush);
    Z=mix(Z,-5.2-order*.66,rush);moving=rush>0&&rush<1
   }
   if(dead>=1&&u.rest){[X,Y,Z]=u.rest}else if(dead>=1)u.rest=[X,Y,Z]
  }else{
   const lead=row%5===2;
   const climbTime=stats.win?time:min(time,14.5);
   const waiting=max(0,climbTime-7.65-line*1.46-lane*.17);
   climb=lead?smooth(sat(waiting/3.65)):0;
   const aim=inGate?Math.sign(x)*(1.21+.52*(order%3)):x+file*.58;
   X=mix(X,aim,a);Z=mix(Z,4.54+line*.79,a);
   if(lead){
    Z-=min(1,waiting)*line*.79+climb*2.49;
    Y=climb*(deck+.85);
    if(climb===1&&stats.win){const over=smooth(sat((waiting-3.65)/.9));Z-=over*.97;Y-=over*.96;X+=over*((line%3)-1)*.61}
   }
   if(stats.win&&inGate&&!lead){
    const rush=smooth(sat((time-15-order*.17)/3.45));
    X=mix(X,Math.sign(x)*(.72+.47*(order%3)),rush);Z=mix(Z,-5.2-order*.66,rush)
   }
   if(lead&&dead>0){
    Z+=dead*1.26;Y*=1-dead
   }
   if(!stats.win&&fall===99){
    const down=lead?smooth(sat((time-14.5)/2.2)):0;
    Y*=1-down;Z+=climb*2.49*down;
    const flee=lead?smooth(sat((time-16.7)/3.6)):retreat;
    Z+=flee*(13+line);X=mix(X,x+file*.75,flee);angle+=PI*sat(flee*6)
   }
   moving=a>0&&a<1||waiting>0&&waiting<4.55||retreat>0&&(!stats.win||inGate)
  }
  if(u.mounted&&moving){
   const travel=Math.hypot(X-(u.lastX??X),Z-(u.lastZ??Z));
   u.stride+=travel*4.35
  }
  if(u.mounted){u.lastX=X;u.lastZ=Z;u.walk=moving}
  u.px=X;u.py=Y;u.pz=Z;u.yaw=angle;
  if(single===u){halo.position.set(X,Y+.14,Z);halo.scale.setScalar(u.mounted?1.9:1)}
  bounds.center.set(X,Y+.8,Z);
  if(!clip.intersectsSphere(bounds))continue;
  if(u.mounted){
   dummy.position.set(X,Y+height(X,Z)+dead*.21,Z);
   dummy.rotation.set(1.51*dead,angle-PI/2,0,'YXZ');dummy.scale.setScalar(.9);dummy.updateMatrix();
   horses.draw(u,dummy.matrix,cam.position.distanceToSquared(bounds.center)>2401&&u!==single);
   continue
  }
  if(cam.position.distanceToSquared(bounds.center)>2500&&u!==single){
   dummy.position.set(X,Y+.06+dead*.08,Z);
   dummy.rotation.set(dead*1.52,angle,0,'YXZ');dummy.scale.setScalar(.89);dummy.updateMatrix();
   u.far.setMatrixAt(u.far.units.length,dummy.matrix);u.far.units.push(u);continue
  }
  const slot=body.units.length;body.units.push(u);
  const swing=moving?sin(time*12+phase):0;
  const thrust=(field?.started?u.strike:live?side?live.started:live.wings[u.cohort].order==='Assault'&&live.wings[u.cohort].advance>=.99:t>8&&t<16)?max(0,sin(t*5+phase))**5:0;
  const tumble=dead*1.52;
  dummy.position.set(X,Y+(Y===0?height(X,Z):0)+.034*abs(swing)+.09*dead,Z);
  dummy.rotation.set(tumble+.14*thrust,angle,.032*sin(time*2+phase),'YXZ');
  dummy.scale.setScalar(.89);dummy.updateMatrix();body.setMatrixAt(slot,dummy.matrix);
  put(spear,slot,.192,.63,.143,.16+.15*swing+thrust*1.35+(side&&time<8?.54:0));
  put(feet[0],slot,-.088,.419,0,swing*.64);put(feet[1],slot,.088,.419,0,-swing*.64)
 }
 horses?.finish();
 for(const formation of formations)for(const m of formation){
  m.count=formation[0].units.length;m.visible=m.count>0;m.boundingSphere=null;
  if(m.visible){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true}
 }
 if(live){live.present=attackers;live.defenders=defenders}
 artillery.draw(cam);
 const shots=field?.started?ranks.filter(u=>u.shot&&field.clock-u.shot[0]<.38).map(u=>u.shot):[];
 for(const [g,f,x,h] of arrows){
  if(field?.started){
   const shot=shots.pop();g.visible=!!shot;
   if(shot){
    const [at,x,z,tx,tz]=shot,v=(field.clock-at)/.38;
    g.position.set(mix(x,tx,v),.85+3*v*(1-v),mix(z,tz,v));
    g.rotation.set((2*v-1)*.45,Math.atan2(tx-x,tz-z),0,'YXZ')
   }
   continue
  }
  const k=(t*.79+f)%1;
  g.visible=live?live.started&&!field.started:t>1&&t<14;
  const wing=live?.wings[x<0?0:2];
  const outgoing=live&&(wing.order==='Volley'||live.wings[1].order==='Volley')&&f<.7;
  const v=outgoing?1-k:k;
  g.position.set(x+f*2-1,(deck+1)*(1-v)+(3+h)*4*v*(1-v),1.7+(15-10*(wing?.advance??advance)+h)*v);
  g.rotation.y=outgoing?PI:0;
  g.rotation.x=-Math.atan2(-6.23+4*(3+h)*(1-2*k),15-10*advance+h)
 }
 for(const [m,x,size] of flags){
  const p=m.geometry.attributes.position;
  for(let i=0;i<p.count;i++){const u=Math.floor(i/10)/12;p.setZ(i,size*u*(.133*sin(p.getX(i)*5+t*3+x+u*4)+.108))}
  p.needsUpdate=true;m.geometry.computeVertexNormals()
 }
 for(const [m,x] of dust)m.position.x=x+2*sin(x+t*.28)
}
function stop(){
 detach();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
 cancelAnimationFrame(frameId);window.removeEventListener('resize',size);orbit.dispose();observer.disconnect();
 for(const [m] of flags)m.material.map.dispose();
 paving?.material.map.dispose();artillery.mist.dispose();haze.dispose();tex.dispose();Q.dispose(scene);r.dispose();canvas.onpointerdown=canvas.onpointerup=null
}
const observer=new MutationObserver(()=>{if(!canvas.isConnected)stop()});
observer.observe(document.body,{childList:true,subtree:true});
const blockers=site.cover.map(m=>[m,new T.Box3().setFromObject(m)]);
const sight=new T.Line3(),hit=new T.Vector3(),vision=new T.Ray();
let watching=false;
function reveal(){
 sight.start.copy(cam.position);sight.end.copy(orbit.target);sight.end.y=.85;
 vision.set(sight.start,sight.delta(vision.direction).normalize());
 for(const [m,bounds] of blockers){
  if(m.userData.destroyed)continue;
  const hide=(field.started||watch)&&vision.intersectBox(bounds,hit)&&hit.distanceTo(cam.position)<sight.distance();
  m.visible=!(hide&&(watch||single&&follow));
  m.material.opacity=hide?.2:1;
  if(m.material.transparent!==!!hide){
   m.material.transparent=!!hide;m.material.depthWrite=!hide;m.material.needsUpdate=true
  }
 }
}
function tick(now){
 if(!canvas.isConnected||host.closest("#modal")?.style.display==="none")return stop();
 if(!paused){
  let delta=min(.25,max(0,now-start)*.001)*speed;
  time+=delta;
  const duration=delta;
  if(live)steer();
  if(live)while(delta>0){
   const d=min(.04,delta);
   if(!field.started)field.pre(d);
   artillery.fire.step(d,flaming&&!field.started?archers.filter(a=>a.fall===Infinity&&a.py<.2).slice(0,8):[],live.gate>=1);
   evac.step(d);
   live.heat=artillery.fire.heat;
   live.step(d);delta-=d
  }
  artillery.step(duration,live?live.started&&!live.result&&(artillery.focus||!field.started&&live.gate<1&&live.wings.some(w=>w.order==='Assault')):time>1&&time<14,live?.ramHits||0)
 }
 start=now;orbit.update();
 if(auto){
  const f=smooth(sat(time/10));
  cam.position.set(17-7*f,14-6*f,36-15*f);
  orbit.target.set(0,3.9,8-6*f);orbit.update()
 }
 if(field?.started&&!entered){
  entered=true;follow=!watch;
  const opening=field.nav.route.find(p=>Math.abs(p[1])<.1);
  if(!watch)aim(single?.px??opening?.[0]??0,single?.pz||0,single?27:36);
  trail.visible=true;rallyRing.position.set(column.rallyPoint[0],.12,column.rallyPoint[1]);
  objective.visible=true;objective.position.set(field.nav.objective.p[0],.19,field.nav.objective.p[1]);
  panel.querySelector('.orders-help').textContent='Secure '+field.nav.court.name+' for four seconds. Follow gold through the breach. L leads riders. G within 20 m rallies at teal. Ride into gold to capture.';
  panel.querySelector('[data-fire]').hidden=true;
  panel.querySelector('[data-group="1"]').firstChild.textContent='Centre';
  buttons[2].textContent='Approach'
 }
 if(single&&single.fall!==Infinity)single=null;
 halo.visible=!!single;
 pennant.visible=!!column?.leader;rallyRing.visible=!!column?.leader&&entered;
 if(column?.leader)pennant.position.set(column.leader.px,1.3,column.leader.pz);
 const lead=single||field?.lead;
 if(follow)watch=false;
 if(watch){
  const u=evac.running.findLast(r=>r.delay<=0);
  if(u)watchGroup(u.x,u.z)
 }
 if(lead&&follow){
  const factor=single?.45:.15;
  const dx=(lead.px-orbit.target.x)*factor,dz=(lead.pz-orbit.target.z)*factor;
  for(const p of [cam.position,orbit.target]){p.x+=dx;p.z+=dz}
  orbit.update()
 }
 if(field?.started||watch||watching){
  watching=watch;reveal();
  const {x,z}=orbit.target;sun.position.set(x-42,41,z+35);sun.target.position.set(x,0,z);sun.target.updateMatrixWorld()
 }
 animate(time);
 if(live)updateOrders();else status.textContent=time<1?'Form ranks':time<6?'Arrow volleys':time<9?'Raise ladders':time<14?'Storm the walls':stats.win?'Gate breached':'Assault repulsed';
 mark.textContent=now<marked?mark.textContent:'Drag to orbit · Scroll to zoom';
 host.querySelector('#btl-you').textContent='Attackers  '+(live?live.present:stats.men-Math.round(stats.lost*smooth(sat((time-9)/7))));
 host.querySelector('#btl-foe').textContent='Guards  '+(live?live.defenders:stats.foe);
 r.render(scene,cam);
 if((live?live.result:time>=21)&&!ended){ended=true;detach();panel.remove();if(live&&casualties)live.result.casualties=casualties();
  if(live){live.result.enemyLeft=live.defenders;live.result.damage=damageReport(site,live.gate);live.result.census=census(stats.site)}
  complete(live?.result)}
 if(!ended)frameId=requestAnimationFrame(tick)
}
host.querySelector('#btl-skip').onclick=()=>{time=21;paused=false};
start=performance.now();tick(start)
}
