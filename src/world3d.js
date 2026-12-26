import {present} from './brush3d.js';
import {floodplain} from './landscape3d.js';
import {goods,carry,cargo} from './goods3d.js';
import {lighting,waterPaint,painted} from './light3d.js';
import {meadow,conifer,sapling,tree} from './qmodels.js';
import {landmark} from './regional3d.js';
import {locality} from './settlements.js';
import * as T from 'three';
import {S} from './state.js';
import {ui} from './ui.js';
import {GN,TOWNS,RW,RH} from './data.js';
import {rat,heroPos,hero} from './realm.js';

import {now as weather} from './weather.js';
import {skyEffects,dispose,person,begin,finish,clump,quad,box,tube,lantern,house,animal,cart,boat,horse} from './qmodels.js';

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
 const song=sc.court.key==='kaifeng',jin=sc.court.key==='jin',lacquer=song?red:jin?0x60331c:0x223f80;
 begin(610);
 for(let i=-10;i<=10;i++)for(let j=-4;j<=10;j++)box(i,-.2,j,.99,.2,.99,jin?((i+j)%2?0xa66c39:0xb47f46):song?((i+j)%2?stone:0xcdb688):((i+j)%2?0xe4c791:0xe9d2ab));
 for(const side of [-1,1]){
  box(side*1.46,.015,4,.08,.018,12,gold);
  for(let j=0;j<4;j++){
   const x=side*9.1,z=j*3;
   tube([x,0,z],[x,5,z],.27,lacquer,12);
   for(const y of [.02,.48,3.5,4.4])box(x,y,z,.67,.13,.67,gold);
   lantern(x-side*.59,2.93,z,.24)
  }
 }
 box(0,0,4,2.95,.018,12,sc.decline?0x736052:song?0xa5201b:jin?0x852a1b:0x213971);
 for(let j=0;j<10;j++)for(const side of [-1,1])box(side*1.31,.02,j,.11,.01,.56,gold);
 box(0,0,-3.3,21,5.5,.32,lacquer);
 for(let i=-10;i<=10;i++){
  if(jin){
   for(let j=0;j<15;j++)tube([i-.5,j*.34+.17,-3.07],[i+.5,j*.34+.17,-3.07],.18,j%2?0x91542b:0x77401c,7);
   if(i%3===0)box(i,.05,-2.81,.25,4.9,.25,0x54260f);
   continue
  }
  if(!song){
   const depth=-2.85+i*i*.022;
   box(i,0,depth,1,4.8,.14,0xf4d6a1);
   for(const side of [-1,1])for(let j=0;j<4;j++)
    tube([i-.5,1.65+(j+side*.37)*.73,depth+.081],[i+.5,1.65+(j-side*.37)*.73,depth+.081],.042,wood,5);
   box(i,.24,depth+.11,1,.87,.08,lacquer);
   clump(i,.65,depth+.16,.24,.24,.06,gold);
   tube([i,4.39,depth],[i*.5,6.4,-.58],.071,wood);
   continue
  }
  box(i,.5,-3.09,.84,3.9,.15,0x56221a);
  for(let j=-1;j<=1;j++)box(i+j*.21,.75,-2.97,.034,3.34,.06,gold);
  if(i%2===0)lantern(i,3.46,-2.61,.19)
 }
 for(let i=0;i<4;i++)box(0,.145*i,-1.1-i*.117,6-i*.5,.15,3.4-i*.41,i%2?gold:lacquer);
 for(const side of [-1,1]){
  const x=side*2.23;
  box(x,.22,-1.26,.64,3.89,.12,lacquer);
  for(let j=0;j<5;j++)clump(x,1+j*.55,-1.15,.147,.156,.035,gold);
  lantern(side*3.08,2.53,-1.07,.26)
 }
 box(0,.58,-1.38,3.4,3.65,.18,song?0x6b2717:lacquer);
 clump(0,2.74,-1.22,1.32,1.32,.12,gold);
 clump(0,2.74,-1.1,1.13,1.13,.09,song?0xe57428:jin?0x772e19:0x2845a1);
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
  const id=im===sc.hero?heroRole():ruler?song?14:jin?23:22:guard?song?13:jin?19:18:!song?jin?21:20:kind.startsWith('minister')?15+m++:/purple|noble/.test(kind)?15:/scarlet|chief/.test(kind)?16:17;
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
 const cloth=S.visiting==='yanjing'?0x254684:S.visiting==='dongjing'?0x654448:red;
 begin(52);
 for(let i=-10;i<10;i++)box(0,-.16,i*.34,10,.16,.332,[0xb98047,0xa76c39,0xb07841][Math.abs(i)%3]);
 box(0,0,-3.18,10,4,.2,wood);
 for(let i=-4;i<=4;i++){
  if(S.visiting==='dongjing'){
   for(let j=0;j<13;j++)tube([i-.5,.2+j*.29,-3],[i+.5,.2+j*.29,-3],.156,j%2?0x874a27:0x98562e,8);
   if(i%2===0)lantern(i,3.22,-2.35,.15);
   continue
  }
  box(i,.26,-3,.87,3.44,.18,S.visiting==='yanjing'?0xffdc9c:i%2?0xcb9148:0xebb666);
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
 goods(sc.good,0,0,0,1.02);
 finish(crate);
 const inspect=()=>ui.toast((GN[sc.good]||sc.good)+(sc.qty()==null?'':' · '+sc.qty()+' in stock'));
 function item(){
  const o=crate.clone();o.userData.click=inspect;scene.add(o);return o
 }
 const stack=Array.from({length:40},(_,i)=>{
  const c=item();c.position.set((i%2?1:-1)*(1.69+Math.floor(i/2)%5*.56),.176+Math.floor(i/10)*.59,-2.42);return c
 });
 const player=actor(scene,heroRole(),1.38);
 const crew=sc.team.map(w=>{
  const a=actor(scene,S.visiting==='dongjing'?21:S.visiting==='yanjing'?20:w.i?3:11,1.43);
  a.root.userData.click=()=>w.body.emit('pointerdown');
  const pads=w.pads.flat().map(im=>{const c=item();c.position.set(x(im.x),(w.y-im.y)/63,z(w.y)-.14);return {im,c}});
  const load=item();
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

// Sum the neighbouring elevation samples before adding erosion. Coordinates
// are global, so adjacent chunks meet even when generated in different frames.
function relief(x,z){
 const i=Math.floor(x),j=Math.floor(z),c=rat(i,j);
 if(!c||c.road||c.trail||c.lair||c.ecity||c.town||!'HmM'.includes(c.t))return 0;
 let total=0,weight=0,shore=1;
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
  const q=rat(a,b),dx=Math.abs(x-a-.5),dz=Math.abs(z-b-.5);
  const h=!q||q.road||q.trail||q.lair||q.town||q.ecity?0:q.t==='H'?.38:q.t==='m'?.91:q.t==='M'?1.48:0;
  if(!h)shore=Math.min(shore,Math.max(dx-.5,dz-.5)*2.12);
  const w=Math.max(0,1-(dx*dx+dz*dz)*.69)**2;
  total+=h*w;weight+=w
 }
 const fold=.78+.19*Math.sin(3.2*x+1.7*z+Math.sin(z*3.1))+.12*Math.sin(5*z-4.1*x)+.072*Math.sin(x*13+z*7)+.033*Math.cos(z*23-x*17);
 return T.MathUtils.smoothstep(shore,0,.99)*fold*total/weight
}
function hills(group,x0,z0){
 const verts=[],colors=[],ids=[],lookup=new Map(),color=new T.Color(),res=8;
 const plain=new T.Color(0x99b35b),greens=new T.Color(0x638642),scree=new T.Color(0x73756a),snow=new T.Color(0xe9ebdd);
 function sample(x,z){
  const key=z*res*(RW*res+1)+x*res;
  if(lookup.has(key))return lookup.get(key);
  const h=relief(x,z),index=verts.length/3;
  verts.push(x,h-.017,z);
  const band=h+.075*Math.cos(x*5+z*11);
  color.copy(greens).lerp(scree,T.MathUtils.smoothstep(band,.34,.92)).lerp(snow,T.MathUtils.smoothstep(band,1.09,1.37));
  color.multiplyScalar(.91+.19*Math.sin(8*x-3*z)+.16*Math.sin(17*z+4*x));
  color.lerp(plain,1-T.MathUtils.smoothstep(h,.015,.32));
  colors.push(color.r,color.g,color.b);lookup.set(key,index);return index
 }
 for(let z=z0;z<z0+8;z++)for(let x=x0;x<x0+8;x++){
  if(!relief(x+.5,z+.5))continue;
  for(let j=0;j<res;j++)for(let i=0;i<res;i++){
   const u=x+i/res,v=z+j/res,d=1/res;
   const a=sample(u,v),b=sample(u+d,v),c=sample(u,v+d),e=sample(u+d,v+d);
   ids.push(a,c,b,b,c,e)
  }
  for(let i=0;i<3;i++){
   const u=x+.5+.34*Math.sin(i*2.2+x+z),v=z+.5+.39*Math.cos(i*2.2+x+z),h=relief(u,v);
   if(h<.72)conifer(u,h-.026,v,.36+i*.058,false,true)
  }
 }
 if(!ids.length)return;
 const geo=new T.BufferGeometry();
 geo.setIndex(ids);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setAttribute('finishId',new T.Uint8BufferAttribute(new Uint8Array(verts.length/3),1));
 geo.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({vertexColors:true});mat.onBeforeCompile=painted;
 group.add(new T.Mesh(geo,mat))
}
function terrain(scene,x0,z0){
 const g=new T.Group();scene.add(g);begin(1+x0+z0*RW);hills(g,x0,z0);
 for(let j=z0;j<z0+8;j++)for(let i=x0;i<x0+8;i++){
  const c=rat(i,j);if(!c)continue;
  const x=i+.5,z=j+.5,n=(i*17+j*37+i*j*11)%101;
  const water='RCLS'.includes(c.t);
  const banks=[[0,1],[1,0],[-1,0],[0,-1]];
  if(!water&&!c.road&&!c.town&&!c.ecity){
   for(const [a,b] of banks){
    if(!'RCLS'.includes(rat(i+a,j+b)?.t))continue;
    if(n%7===1)tree(x+a*.159,0,z+b*.159,.73,3);
    if(n%3===2)for(let k=-1;k<=1;k++){
     const h=.365+.082*Math.cos(k*2+n);
     clump(x+a*h+k*b*.165,-.018,z+b*h+k*a*.165,.127,.094,.128,(k+n)%3?0xa4a36b:0x788052)
    }
    for(let k=0;k<3;k++){
     const u=x+a*.33+b*k*.101,v=z+b*.33+a*k*.101;
     tube([u,-.092,v],[u+.04,.093+.056*Math.sin(i+k),v],.025,0x829738,4,.009)
    }
   }
  }
  if(c.road||c.trail){
   if(water){
    const across=rat(i-1,j)?.road||rat(i+1,j)?.road;
    for(let k=-5;k<=5;k++){
     const y=.024+.052*Math.cos(k*.276),d=k*.101;
     box(x+(across?d:0),y-.069,z+(across?0:d),across?.099:.384,.081,across?.384:.099,k%2?0x9b5b29:0xc28849);
     if(k%2===0)for(const side of [-1,1])box(x+(across?d:.172*side),y,z+(across?.172*side:d),.031,.113,.031,0x694326)
    }
   }
  }else if(!water&&!c.ecity&&!c.town&&!c.lair){
   if('HmM'.includes(c.t))continue;
   if(c.t==='F'||n%17===0){
    for(let a=0;a<(c.t==='F'?3:1);a++){
     const u=x+(a-1)*.268,v=z+(a%2?-.22:.17);
     if((i+j+a)%3===0)sapling(u,0,v,.58+n*.002,n%8===0);
     else conifer(u,0,v,.62+n*.002,false,true)
    }
   }else if(c.t==='f'||n%5===0){
    const a=.35*Math.sin(i*.64+j*.34),dx=Math.cos(a),dz=Math.sin(a);
    const corner=(u,v)=>[x+u*dx+v*dz,.013,z+v*dx-u*dz];
    for(let k=-3;k<=3;k++){
     const u=k*.092,L=.262+.04*Math.sin(k*.6+n);
     quad(corner(u,-L),corner(u+.072,-L),corner(u+.072,L),corner(u,L),n%2?0xdab64b:0x769b30)
    }
   }else meadow(x,z,c.realm==='xia',14)
  }
  const tw=TOWNS.find(t=>t.x===i&&t.y===j);
  if(tw||c.ecity&&rat(i-1,j)?.ecity!==c.ecity&&rat(i,j-1)?.ecity!==c.ecity){
   const id=tw?.id||c.ecity,profile=locality(id);
   const town=new T.Group();g.add(town);town.position.set(i+1,.04,j+1);town.scale.setScalar(profile ? .202+.039*profile.rank:.38);town.scale.y*=profile?1.13:1.19;town.userData.mapTown=true;
   finish(g,false);begin(i+j*37);
   tube([0,-.12,0],[0,.125,0],2.97,0x9f966b,12,2.61);
   for(let j=0;j<16;j++){
    const a=(j+.5)*Math.PI/8;
    if(j===0||j===15)continue;
    const u=Math.sin(a),v=Math.cos(a);
    if(j%4===1)sapling(2.53*u,.018,2.53*v,1.73,j%8===1);
    if(!profile||profile.rank>=3||profile.plan==='frontier')tube([u*2.5,.068,v*2.5],[u*2.5,.55,v*2.5],.202,0x867962,7,.157)
   }
   if(['kaifeng','dongjing','yanjing'].includes(id)){
    landmark(id);finish(town);continue
   }
   const {rank,north,wealth,plan}=profile;
   const tile=rank===0?0xa57436:north?0x634237:0x3b464a;
   house(0,.12,-1,2.41,1.59,.91+rank*.072,rank>=3,rank===4?3:rank>=2?2:1,tile);
   for(const s of [-1,1]){
    if(rank||s<0)house(s*1.21,.12,.93,1.23,1.14,.811,false,rank===4&&s>0?2:1,tile);
    if(rank>=3||plan==='frontier'){
     box(s*2.4,0,0,.2,.69,5,wood);
     box(s*1.52,0,2.4,1.8,.65,.2,wood)
    }
    if(wealth===2)lantern(s*.57,1.09,1.54,.17)
   }
   const model=finish(town);
   if(!wealth)model.material.color.setHex(0x958978);
  }
  if(c.lair&&!S.lairs?.[c.lair.id||c.lair]){
   for(const side of [-1,1]){
    box(x+side*.36,0,z,.085,.42,.81,wood);
    for(let j=0;j<6;j++)tube([x+side*.36,.36,z-.35+j*.137],[x+side*.36,.55,z-.35+j*.137],.055,wood,5,.015)
   }
   box(x,.03,z,.79,.38,.72,wood);
   box(x,.04,z+.365,.235,.36,.036,0x3e261b);
   for(let a=-2;a<=2;a++)box(x+a*.16,.48,z+.3,.074,.14,.1,red);
   box(x,0,z,.043,1.28,.04,wood);box(x+.18,.98,z,.35,.23,.05,0x41252a)
  }
 }
 finish(g,false);return g
}
function road(scene,sc){
 const tiles=new Map(),people=new Map();
 floodplain(scene);
 begin(36);box(RW/2,-.4,RH/2,RW+80,.26,RH+80,0x308c8c);
 const sea=finish(scene,false);sea.material.onBeforeCompile=waterPaint;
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
    else if(id==='cart')cart(g,!key.c);else if(id==='boat')boat(g);else if(id==='horse')horse(g,0);else animal(g,id)
   }
   const p=a.g.position,d=Math.hypot(p.x-x,p.z-z);
   if(d>.001)a.g.rotation.y=Math.atan2(p.z-z,x-p.x);
   p.set(x,id==='boat'?-.12:.035+relief(x,z),z);
   if(a.actor){
    a.actor.root.rotation.y=0;
    const f=d>.001?Math.sin(t*.016):0;
    for(let i=0;i<2;i++){a.actor.legs[i].rotation.z=(i?1:-1)*f*.46;a.actor.arms[i].rotation.z=(i?-1:1)*f*.35}
   }
  }
  const [u,v]=heroPos();put(sc,u+.5,v+.5,heroRole(),.9);ring.position.set(u+.5,.052,v+.5);
  // A traveller on a city tile must stay visible above its roofs.
  const c=rat(Math.round(u),Math.round(v));
  const lift=c?.town||c?.ecity?2.21:0;
  people.get(sc).g.position.y+=lift;ring.position.y+=lift+relief(u+.5,v+.5);
  for(const [b,s] of sc.bandSpr||[])put(s,s.x/32,s.y/32-.34,['wolf','bear','tiger','boar'].includes(b.k)?b.k:8);
  for(const list of [sc.armSpr,sc.hostSpr])for(const [code,q] of list||[])if(q.box){
   const b=q.box;
   for(let i=-1;i<=1;i++)put((list===sc.armSpr?'army':'host')+code+':'+i,(b.x+b.w/2)/32+i*.35,(b.y+b.h/2)/32,list===sc.armSpr?13:18,.51)
  }
  for(const [,s] of sc.tmSpr||[])put(s,s.x/32,s.y/32-.25,11);
  for(const [,s] of sc.cvSpr||[])put(s,s.h.x/32,s.h.y/32-.25,s.m.visible?'cart':'boat');
  for(const [,s] of sc.tfSpr||[])for(const p of s.ppl)if(p.visible)put(p,p.x/32,p.y/32-.27,3,.43);
  for(const m of sc.train?.mem||[]){
   if(m.c?.visible){put(m,m.c.x/32,m.c.y/32-.31,'cart');const wagon=people.get(m);if(wagon)carry(wagon,cargo(S.cargo))}
   if(m.h?.visible)put(m.h,m.h.x/32,m.h.y/32-.31,'horse')
  }
  for(const [k,a] of people)if(!live.has(k)){dispose(a.g);people.delete(k)}
  const key=hero.path.length+':'+hero.path.at(-1);
  if(pathKey!==key){
   pathKey=key;while(markers.children.length)dispose(markers.children[0]);
   begin(2);for(const [a,b] of hero.path)box(a+.5,.056+relief(a+.5,b+.5),b+.5,.134,.061,.134,gold);finish(markers,false)
  }
 }
}

export function world(renderer,mode,sc){
 const el=document.getElementById('view'),canvas=renderer.domElement;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,6,-6,.1,180);
 const realm=mode==='realm',court=mode==='court';
 const amb=new T.HemisphereLight(0xfff6de,0xb2a6bd,1.66),sun=new T.DirectionalLight(0xffebc4,2);
 scene.add(amb,sun,sun.target);scene.background=new T.Color(realm?0x399892:0x321e1b);
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.1,far:70});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.018;
 if(realm)cmInit();
 function cmInit(){
  const [x,y]=heroPos();
  sc.cameras.main.centerOn(x*32+16,y*32+16)
 }
 const illuminate=lighting(scene,sun,amb,mode);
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
  const p=ray.ray.intersectPlane(plane,new T.Vector3());
  if(realm){
   for(const group of scene.children)if(group.isGroup){
    for(const o of group.children)if(o.userData.mapTown&&Math.abs(o.position.x-p.x)<1.35&&Math.abs(o.position.z-p.z)<3.1&&ray.intersectObject(o,true).length){
     return new T.Vector3(o.position.x-.25,0,o.position.z+.25)
    }
   }
   // March from the high side of the ray to the visible slope before picking.
   for(let y=2;y>0;y-=.045){
    const z=p.z+y/Math.tan(.93);
    if(relief(p.x,z)>=y){p.z=z;break}
   }
  }
  return p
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
   let o=hit.object;while(o&&o.visible&&!o.userData.click)o=o.parent;
   if(o&&!o.visible)continue;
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
    renderer.setPixelRatio(Math.min(Math.max(1.18,devicePixelRatio),1.65,2880/w));renderer.setSize(w,h)
   }
   if(!w||!h)return;
   if(realm)cm.preRender();
   const x=realm?cm.midPoint.x/32:0,z=realm?cm.midPoint.y/32:court?2.2+(sc.hero.y-sc.throne)*.0021:0;
   const angle=realm?.93:court?.57:.65;
   const half=realm?Math.min(14,Math.max(7,h/64))/ui.zoom:court?Math.max(5.3,10.3*h/w)/scale:Math.max(3.65,5.5*h/w)/scale;
   cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right;
   const y=realm?.18:court?1.17:.92;
   cam.position.set(x,y+54*Math.sin(angle),z+54*Math.cos(angle));cam.lookAt(x,y,z);cam.updateProjectionMatrix();
   if(!realm||Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>2){
    sun.position.set(x-9,17,z+9);sun.target.position.set(x,0,z);renderer.shadowMap.needsUpdate=true
   }
   precipitation?.(time,weather(),x,z,cam.right+5);
   tick(time,x,z,Math.ceil(Math.max(cam.right,half/Math.sin(angle))+3));
   if(!realm&&!court)label.textContent=sc.roomName+' · '+(GN[sc.good]||sc.good)+' '+(sc.qty()??'');
   scene.userData.pixelHeight=canvas.height;illuminate(time,cam);present(renderer,scene,cam)
  }
 }
}
