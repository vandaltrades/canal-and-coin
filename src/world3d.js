import * as T from 'three';
import {S} from './state.js';
import {ui} from './ui.js';
import {GN,TOWNS,RW,RH} from './data.js';
import {rat,heroPos,hero} from './realm.js';
import {nightF} from './trade.js';
import {now as weather} from './weather.js';
import {skyEffects,dispose,person,begin,finish,clump,box,tube,lantern,house,animal,cart,boat,horse} from './qmodels.js';

const gold=0xe6af48,wood=0x743b22,red=0xa63223,stone=0xb9a889;
const heroRole=()=>S.path==='wen'?6:S.path==='wu'?13:12;

function actor(scene,id,h=1.15){
 const a=person(scene,id,0,0,0,h);
 a.root.rotation.y=Math.PI/2;
 return a
}
function move(a,x,z,t,base=.02){
 const p=a.root.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
 const walking=d>.0001&&d<1;
 if(walking)a.root.rotation.y=Math.atan2(-dz,dx);
 a.phase=(a.phase||0)+(walking?d*11:0);
 const f=walking?Math.sin(a.phase):0;
 p.set(x,base+.035*Math.abs(f),z);
 a.head.rotation.z=.025*Math.sin(t*.002+x);
 for(let i=0;i<2;i++){
  a.arms[i].rotation.z=(i?1:-1)*f*.38;
  a.legs[i].rotation.z=(i?-1:1)*f*.46
 }
}
function palace(scene,sc){
 const song=sc.court.key==='kaifeng',jin=sc.court.key==='jin',lacquer=song?red:jin?0x4b3329:0x17525a;
 begin(610);
 for(let i=-10;i<=10;i++)for(let j=-4;j<=10;j++)box(i,-.2,j,.99,.2,.99,(i+j)%2?stone:0xcdb688);
 for(const side of [-1,1]){
  box(side*1.46,.015,4,.08,.018,12,gold);
  for(let j=0;j<4;j++){
   const x=side*9.1,z=j*3;
   tube([x,0,z],[x,5,z],.27,lacquer,12);
   for(const y of [.02,.48,3.5,4.4])box(x,y,z,.67,.13,.67,gold);
   lantern(x-side*.59,2.93,z,.24)
  }
 }
 box(0,0,4,2.95,.018,12,sc.decline?0x736052:0xa5201b);
 for(let j=0;j<10;j++)for(const side of [-1,1])box(side*1.31,.02,j,.11,.01,.56,gold);
 box(0,0,-3.3,21,5.5,.32,lacquer);
 for(let i=-10;i<=10;i++){
  box(i,.5,-3.09,.84,3.9,.15,0x56221a);
  for(let j=-1;j<=1;j++)box(i+j*.21,.75,-2.97,.034,3.34,.06,gold);
  if(i%2===0)lantern(i,3.46,-2.61,.19)
 }
 for(let i=0;i<4;i++)box(0,.145*i,-1.1-i*.117,6-i*.5,.15,3.4-i*.41,i%2?gold:lacquer);
 box(0,.58,-1.38,3.4,3.65,.18,0x6b2717);
 clump(0,2.74,-1.22,1.32,1.32,.12,gold);
 clump(0,2.74,-1.1,1.13,1.13,.09,0xe57428);
 for(let i=0;i<16;i++)clump(Math.cos(i*.393)*.9,2.74+Math.sin(i*.393)*.9,-1,.067,.069,.065,gold);
 box(0,.58,-.23,1.06,.4,.73,gold);box(0,.95,-.59,1.06,.97,.15,lacquer);
 for(const s of [-1,1]){
  box(s*.48,.95,-.2,.13,.32,.75,gold);
  for(const z of [-1.4,1.2]){
   const x=s*4.9;
   tube([x,0,z],[x,1.3,z],.095,wood);
   tube([x,1.24,z],[x,1.56,z],.12,gold,8,.34);
   clump(x,1.68,z,.185,.33,.185,0xff7021)
  }
 }
 finish(scene);
 let player,m=0;
 for(const {kind,im} of sc.actors){
  const ruler=kind===sc.court.ruler,guard=kind===sc.court.guard;
  const id=im===sc.hero?heroRole():ruler?14:guard?song?13:18:kind.startsWith('minister')?15+m++:/purple|noble/.test(kind)?15:/scarlet|chief/.test(kind)?16:17;
  const a=actor(scene,id,ruler?1.27:1.12);
  if(im===sc.hero){player=a;continue}
  a.root.position.set((im.x-1152)/100,ruler?.77:.02,(im.y-sc.throne)/100);
  if(ruler){
   a.root.rotation.y=-Math.PI/2;
   for(const leg of a.legs)leg.rotation.z=1.4;
   for(const arm of a.arms)arm.rotation.z=.91
  }
  if(im.input)a.root.userData.click=()=>im.emit('pointerdown')
 }
 return t=>move(player,(sc.hero.x-1152)/100,(sc.hero.y-sc.throne)/100,t,.046)
}
function shop(scene,sc){
 const x=v=>(v-480)/63,z=v=>(v-480)/63;
 const cloth=S.visiting==='yanjing'?0x206863:S.visiting==='dongjing'?0x654448:red;
 begin(52);
 for(let i=-10;i<10;i++)box(0,-.16,i*.34,10,.16,.332,[0xb98047,0xa76c39,0xb07841][Math.abs(i)%3]);
 box(0,0,-3.18,10,4,.2,wood);
 for(let i=-4;i<=4;i++){
  box(i,.26,-3,.87,3.44,.18,i%2?0xcb9148:0xebb666);
  for(let j=-2;j<=2;j++)box(i+j*.17,.4,-2.9,.035,3.24,.04,wood);
  if(i%2===0)lantern(i,3.22,-2.35,.15)
 }
 for(const side of [-1,1]){
  box(side*4.85,0,0,.22,1.3,6.3,wood);
  box(side*4.85,1.3,0,.26,.13,6.3,cloth);
  for(const x of [1.3,4.4])box(side*x,0,-2.49,.115,2.75,.44,wood);
  for(let i=0;i<5;i++)box(side*2.85,.08+i*.59,-2.49,3.18,.092,.65,wood)
 }
 box(0,.01,1.3,2.48,.019,3.7,cloth);
 for(const s of [-1,1])box(s*1.14,.03,1.3,.05,.01,3.7,gold);
 for(const w of sc.team)for(const a of [w.a,w.b]){
  for(const dx of [-.47,.47])box(x(a)+dx,0,z(w.y)-.15,.08,.27,.46,wood);
  box(x(a),.235,z(w.y)-.15,1.14,.06,.5,0x925331)
 }
 finish(scene);
 const crate=new T.Group();
 const color=/tea|green|herb/.test(sc.good)?0x679042:/silk|cloth/.test(sc.good)?cloth:0xc48b45;
 box(0,0,0,.39,.252,.33,color);
 for(const s of [-1,1])box(s*.123,0,0,.034,.259,.344,0x603822);
 finish(crate);
 const stack=Array.from({length:40},(_,i)=>{
  const c=crate.clone();scene.add(c);c.position.set((i%2?1:-1)*(1.69+Math.floor(i/2)%5*.56),.176+Math.floor(i/10)*.59,-2.42);return c
 });
 const player=actor(scene,heroRole(),1.38);
 const crew=sc.team.map(w=>{
  const a=actor(scene,w.i?3:11,1.43);
  a.root.userData.click=()=>w.body.emit('pointerdown');
  const pads=w.pads.flat().map(im=>{const c=crate.clone();scene.add(c);c.position.set(x(im.x),(w.y-im.y)/63,z(w.y)-.14);return {im,c}});
  const load=crate.clone();scene.add(load);
  return {a,w,pads,load}
 });
 return t=>{
  const count=sc.qty()??0;
  stack.forEach((c,i)=>c.visible=i<count);
  move(player,x(sc.hero.x),z(sc.hero.y),t,.048);
  for(const {a,w,pads,load} of crew){
   move(a,x(w.body.x),z(w.y)+.22,t);
   a.root.rotation.y=w.body.flipX?Math.PI:0;
   for(const {im,c} of pads)c.visible=im.visible;
   load.visible=w.load.visible;
   const lift=(w.y-w.load.y)/63;
   load.position.set(x(w.load.x),lift,z(w.y)+.15);
   a.body.rotation.z=load.visible?-.45+lift*.6:0;
   if(load.visible)for(const arm of a.arms)arm.rotation.z=.65+lift*1.38
  }
 }
}

function terrain(scene,x0,z0){
 const g=new T.Group();scene.add(g);begin(1+x0+z0*RW);
 for(let j=z0;j<z0+8;j++)for(let i=x0;i<x0+8;i++){
  const c=rat(i,j);if(!c)continue;
  const x=i+.5,z=j+.5,n=(i*17+j*37+i*j*11)%101;
  const water='RCLS'.includes(c.t);
  if(!water)box(x,-.29,z,1,.29,1,c.t==='T'||c.ecity?0xc1aa70:c.realm==='xia'?0xcbb078:[0x97ae58,0x99b35b,0x91a953,0x99af59][n%4]);
  else if(n%4===1)box(x,-.132,z,.28,.015,.024,0x87d0bc);
  if(c.road||c.trail){
   const w=c.trail?.14:.31,color=water?0x935129:c.trail?0xb18a51:0xe2c08a;
   box(x,-.09,z,w,.11,w,color);
   for(const [a,b] of [[0,1],[1,0],[-1,0],[0,-1]]){
    const q=rat(i+a,j+b);if(q?.road||q?.trail||q?.town)box(x+a*.31,-.07,z+b*.31,a?.4:w,.084,b?.4:w,color)
   }
  }else if(!water&&!c.ecity&&!c.town&&!c.lair){
   if('HmM'.includes(c.t)){
    const h=(c.t==='M'?1.27:c.t==='m'?.74:.31)+n/235;
    tube([x,-.21,z],[x-.15,h,z],.84,0x747e65,7,.03);
    tube([x-.09,h*.58,z],[x-.15,h+.02,z],.326,c.t==='M'?0xf4eacf:0xaab070,7,.024)
   }else if(c.t==='F'||n%17===0){
    for(let a=0;a<(c.t==='F'?3:1);a++){
     const u=x+(a-1)*.268,v=z+(a%2?-.22:.17);
     box(u,0,v,.067,.26,.067,wood);
     tube([u,.16,v],[u,.61+n*.003,v],.213,[0x496d39,0x286048,0x628533][a],6,.011)
    }
   }else if(n%3===0)for(let a=0;a<3;a++)box(x-.28+a*.23,.001,z,.16,.021,.66,n%2?0xc7b857:0x799641)
  }
  const tw=TOWNS.find(t=>t.x===i&&t.y===j);
  if(tw||c.ecity&&rat(i-1,j)?.ecity!==c.ecity&&rat(i,j-1)?.ecity!==c.ecity){
   const big=tw?.cap||!!c.ecity;
   const town=new T.Group();g.add(town);town.position.set(i+1,.04,j+1);town.scale.setScalar(big?.38:.31);
   finish(g);begin(i+j*37);
   box(0,0,0,5,.14,5,stone);
   house(0,.12,-1,2.45,1.7,1.18,big,big?2:1);
   for(const s of [-1,1]){
    house(s*1.29,.12,.93,1.43,1.23,.84);
    box(s*2.4,0,0,.2,.69,5,wood);
    box(s*1.52,0,2.4,1.8,.65,.2,wood)
   }
   finish(town);
  }
  if(c.lair&&!S.lairs?.[c.lair.id||c.lair]){
   box(x,.03,z,.79,.48,.72,wood);
   for(let a=-2;a<=2;a++)box(x+a*.16,.48,z+.3,.074,.14,.1,red);
   box(x,0,z,.043,1.28,.04,wood);box(x+.18,.98,z,.35,.23,.05,0x41252a)
  }
 }
 finish(g,false);return g
}
function road(scene,sc){
 const tiles=new Map(),people=new Map();
 begin(36);box(RW/2,-.4,RH/2,RW+80,.26,RH+80,0x399892);finish(scene,false);
 const ring=new T.Mesh(new T.RingGeometry(.33,.393,32),new T.MeshBasicMaterial({color:0xffda49,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;scene.add(ring);
 const markers=new T.Group();scene.add(markers);
 let pathKey='';
 return (t,x,z,r)=>{
  const seen=new Set();
  for(let j=Math.floor((z-r)/8)*8;j<=z+r;j+=8)for(let i=Math.floor((x-r)/8)*8;i<=x+r;i+=8){
   if(i<0||j<0||i>=RW||j>=RH)continue;
   const id=i+j*RW;seen.add(id);if(!tiles.has(id))tiles.set(id,terrain(scene,i,j))
  }
  for(const [id,g] of tiles)if(!seen.has(id)){dispose(g);tiles.delete(id)}
  const live=new Set();
  function put(key,x,z,id,size=.62){
   if(!Number.isFinite(x+z))return;
   live.add(key);let a=people.get(key);
   if(!a){
    const g=new T.Group();scene.add(g);g.scale.setScalar(size);a={g};people.set(key,a);
    if(typeof id==='number')a.actor=actor(g,id,1.21);
    else if(id==='cart')cart(g);else if(id==='boat')boat(g);else if(id==='horse')horse(g,0);else animal(g,id)
   }
   const p=a.g.position,d=Math.hypot(p.x-x,p.z-z);
   if(d>.001)a.g.rotation.y=Math.atan2(p.z-z,x-p.x);
   p.set(x,id==='boat'?-.12:.035,z);
   if(a.actor){
    a.actor.root.rotation.y=0;
    const f=d>.001?Math.sin(t*.016):0;
    for(let i=0;i<2;i++){a.actor.legs[i].rotation.z=(i?1:-1)*f*.46;a.actor.arms[i].rotation.z=(i?-1:1)*f*.35}
   }
  }
  const [u,v]=heroPos();put(sc,u+.5,v+.5,heroRole(),.9);ring.position.set(u+.5,.052,v+.5);
  // A traveller on a city tile must stay visible above its roofs.
  const c=rat(Math.round(u),Math.round(v));
  const lift=c?.town||c?.ecity?1.53:c?.t==='M'?1.38:c?.t==='m'?.91:0;
  people.get(sc).g.position.y+=lift;ring.position.y+=lift;
  for(const [b,s] of sc.bandSpr||[])put(s,s.x/32,s.y/32-.34,['wolf','bear','tiger','boar'].includes(b.k)?b.k:8);
  for(const list of [sc.armSpr,sc.hostSpr])for(const [code,q] of list||[])if(q.box){
   const b=q.box;
   for(let i=-1;i<=1;i++)put((list===sc.armSpr?'army':'host')+code+':'+i,(b.x+b.w/2)/32+i*.35,(b.y+b.h/2)/32,list===sc.armSpr?13:18,.51)
  }
  for(const [,s] of sc.tmSpr||[])put(s,s.x/32,s.y/32-.25,11);
  for(const [,s] of sc.cvSpr||[])put(s,s.h.x/32,s.h.y/32-.25,s.m.visible?'cart':'boat');
  for(const [,s] of sc.tfSpr||[])for(const p of s.ppl)if(p.visible)put(p,p.x/32,p.y/32-.27,3,.43);
  for(const m of sc.train?.mem||[]){
   if(m.c?.visible)put(m,m.c.x/32,m.c.y/32-.31,'cart');
   if(m.h?.visible)put(m.h,m.h.x/32,m.h.y/32-.31,'horse')
  }
  for(const [k,a] of people)if(!live.has(k)){dispose(a.g);people.delete(k)}
  const key=hero.path.length+':'+hero.path.at(-1);
  if(pathKey!==key){
   pathKey=key;while(markers.children.length)dispose(markers.children[0]);
   begin(2);for(const [a,b] of hero.path)box(a+.5,.056,b+.5,.134,.061,.134,gold);finish(markers,false)
  }
 }
}

export function world(renderer,mode,sc){
 const el=document.getElementById('view'),canvas=renderer.domElement;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,6,-6,.1,180);
 const realm=mode==='realm',court=mode==='court';
 const amb=new T.HemisphereLight(0xfff6de,0xb2a6bd,1.66),sun=new T.DirectionalLight(0xffebc4,2);
 scene.add(amb,sun,sun.target);scene.background=new T.Color(realm?0x399892:0x321e1b);
 sun.castShadow=!realm;Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.1,far:70});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.018;
 if(realm)cmInit();
 function cmInit(){
  const [x,y]=heroPos();
  sc.cameras.main.centerOn(x*32+16,y*32+16)
 }
 const precipitation=realm?skyEffects(scene):null;
 const tick=realm?road(scene,sc):court?palace(scene,sc):shop(scene,sc);
 const overlay=document.createElement('div'),bar=document.createElement('div'),label=document.createElement('span');
 overlay.style.cssText='position:absolute;inset:0;touch-action:none;z-index:1;cursor:pointer';
 bar.style.cssText='position:absolute;bottom:12px;right:48px;padding:6px 10px;background:#27160eee;color:#ffe3a7;border:1px solid #ab7434;border-radius:6px;display:flex;gap:12px;align-items:center';
 overlay.append(bar);bar.append(label);
 function btn(name,fn){const b=document.createElement('button');b.className='btn';b.textContent=name;b.onclick=fn;bar.append(b)}
 const cm=sc.cameras.main;
 if(realm){btn('Follow',()=>cm.startFollow(sc.heroC,true,.14,.14));btn('Atlas',()=>ui.setZoom(1))}
 else{if(court&&sc.prompt)btn('Approach emperor',()=>sc.prompt.emit('pointerdown'));btn('Return',()=>sc.leave())}
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);
 function ground(e){
  const b=overlay.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-b.left)*2/b.width-1,y:1-(e.clientY-b.top)*2/b.height},cam);
  return ray.ray.intersectPlane(plane,new T.Vector3())
 }
 let drag,scale=1,w=0,h=0;
 overlay.oncontextmenu=e=>e.preventDefault();
 overlay.onwheel=e=>{e.preventDefault();if(ui.modalOpen)return;const k=e.deltaY<0?1.25:.8;if(realm)ui.setZoom(ui.zoom*k);else scale=Math.max(.7,Math.min(2.1,scale*k))};
 overlay.onpointerdown=e=>{
  if(ui.modalOpen||e.target!==overlay)return;
  overlay.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,sx:cm.scrollX,sy:cm.scrollY}
 };
 overlay.onpointercancel=()=>drag=null;
 overlay.onpointermove=e=>{
  if(!realm)return;
  if(!drag){
   const p=ground(e),c=rat(Math.floor(p.x),Math.floor(p.z));
   label.textContent=TOWNS.find(t=>t.id===c?.town)?.n||c?.ecity||'Imperial roads';return
  }
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>5||drag.moved){
   drag.moved=true;cm.stopFollow();cm.setScroll(drag.sx-dx*64*cam.right/w,drag.sy-dy*64*cam.top/h/Math.sin(.93))
  }
 };
 overlay.onpointerup=e=>{
  const d=drag;drag=null;if(!d||d.moved||ui.modalOpen)return;
  const p=ground(e);
  if(realm){sc.travelClick(e,{x:p.x*32,y:p.z*32});return}
  for(const hit of ray.intersectObjects(scene.children,true)){
   let o=hit.object;while(o&&!o.userData.click)o=o.parent;
   if(o)return o.userData.click()
  }
  if(court){if(p.z<1.37&&sc.prompt)sc.prompt.emit('pointerdown');else if(p.z>=(sc.entryY-sc.throne)/100)sc.leave()}
  else sc.target={x:p.x*63+480,y:p.z*63+480}
 };
 canvas.getAnimations().forEach(a=>a.cancel());canvas.style.display='block';
 el.append(overlay);cm.visible=false;renderer.shadowMap.needsUpdate=true;
 label.textContent=realm?'Imperial roads':court?sc.court.name:sc.roomName;
 return {
  hide(){overlay.remove();canvas.style.display='none';cm.visible=true;dispose(scene)},
  render(time){
   if(w!==el.clientWidth||h!==el.clientHeight){
    w=el.clientWidth;h=el.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,2560/w));renderer.setSize(w,h)
   }
   if(!w||!h)return;
   const n=nightF(),rain=weather()==='rain';
   amb.intensity=1.69-n*.74;sun.intensity=2.1-n*1.54-(rain?.35:0);
   if(realm)cm.preRender();
   const x=realm?cm.midPoint.x/32:0,z=realm?cm.midPoint.y/32:court?2.2+(sc.hero.y-sc.throne)*.0021:0;
   const angle=realm?.93:court?.57:.65;
   const half=realm?Math.min(14,Math.max(7,h/64))/ui.zoom:court?Math.max(5.3,10.3*h/w)/scale:Math.max(3.65,5.5*h/w)/scale;
   cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right;
   const y=realm?.18:court?1.17:.92;
   cam.position.set(x,y+54*Math.sin(angle),z+54*Math.cos(angle));cam.lookAt(x,y,z);cam.updateProjectionMatrix();
   sun.position.set(x-9,17,z+9);sun.target.position.set(x,0,z);
   precipitation?.(time,weather(),x,z,cam.right+5);
   tick(time,x,z,Math.ceil(Math.max(cam.right,half/Math.sin(angle))+3));
   if(!realm&&!court)label.textContent=sc.roomName+' · '+(GN[sc.good]||sc.good)+' '+(sc.qty()??'');
   renderer.render(scene,cam)
  }
 }
}
