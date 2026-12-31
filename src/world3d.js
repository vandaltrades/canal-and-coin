import {works} from './fortWorks.js';
import {gateway} from './pass3d.js';
import {frontierPosts,fortState,defenders} from './border.js';
import {frontier} from './frontier3d.js';
import {territory,names as stateNames,title as seatTitle} from './territory.js';
import {atlas as imperialAtlas} from './songAtlas.js';
import {pitch} from './camp3d.js';
import {roads as aidRoads,caption as aidCaption} from './camps.js';
import {headcount,loads} from './reliefRoad.js';
import {roadCount,position as flightPosition} from './displacement.js';
import {travelPhase,stride as animalStride} from './qmodels.js';
import {waystation} from './wayside3d.js';
import {equip,hitch,drawCart,gait} from './traffic3d.js';
import {where as convoyPosition} from './convoy.js';
import {patrols} from './patrols3d.js';
import {waterways,shorePlants} from './water3d.js';
import {furnish} from './interiors3d.js';
import {present} from './brush3d.js';
import {floodplain} from './landscape3d.js';
import {goods,carry,cargo} from './goods3d.js';
import {lighting,painted} from './light3d.js';
import {boulder,meadow,conifer,sapling,tree} from './qmodels.js';
import {landmark} from './regional3d.js';
import {locality} from './settlements.js';
import * as T from 'three';
import {S,bus} from './state.js';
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
 for(const side of [-1,1])for(let i=0;i<10;i++){
  const x=side*(1.74+i*.866);
  box(x,.009,-2.41,.783,.412,.739,lacquer);
  box(x,.413,-2.41,.829,.076,.783,gold);
  box(x,.485,-2.41,.819,.047,.76,wood);
  if(i%3===1){
   tube([x,.53,-2.41],[x,1.51,-2.41],.064,gold,10);
   lantern(x,1.74,-2.41,.21)
  }
 }
 finish(scene);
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
 const backPanel=finish(scene);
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
 return (t,x,z,r,az)=>{backPanel.visible=Math.cos(az)>0;move(player,(sc.hero.x-1152)/100,(sc.hero.y-sc.throne)/100,t,.046)}
}
function shop(scene,sc){
 const view=furnish(scene,{w:10,d:6.72,kind:sc.kind,venue:sc,
  roles:S.visiting==='dongjing'?[21,21]:S.visiting==='yanjing'?[20,20]:undefined});
 const player=actor(scene,heroRole(),1.38);
 return (t,x,z,r,az)=>{
  move(player,(sc.hero.x-480)/63,(sc.hero.y-480)/63,t,.052);
  view(t,az,ui.modalOpen?0:Math.min(ui.speed,2))
 }
}

// A compact, smooth kernel joins adjacent ridges across map cells. Use this
// same surface for travellers, waypoints and pointer intersections.
function heightOf(c){
 if(!c||c.road||c.trail||c.lair||c.ecity||c.town)return 0;
 return c.t==='H'?.39:c.t==='m'?.94:c.t==='M'?1.47:0
}
export function relief(x,z){
 const i=Math.floor(x),j=Math.floor(z);
 const {sin,cos}=Math,smooth=T.MathUtils.smoothstep;
 const u=x+.108*sin(z*2.63+x*.74)+.044*cos(z*5.2-x*3.1);
 const v=z+.105*cos(x*2.42-z*.92)+.047*sin(x*5.7+z*3.2);
 let sum=0,weight=0,clear=1;
 const a=Math.floor(u),b=Math.floor(v);
 for(let m=a-1;m<=a+1;m++)for(let n=b-1;n<=b+1;n++){
  const dx=u-m-.5,dz=v-n-.5;
  const f=Math.max(0,1-(dx*dx+dz*dz)*.54),w=f*f*f;
  sum+=heightOf(rat(m,n))*w;weight+=w
 }
 if(!sum)return 0;
 for(let m=i-1;m<=i+1;m++)for(let n=j-1;n<=j+1;n++){
  const c=rat(m,n);
  if(c&&!(c.road||c.trail||c.town||c.ecity||c.lair||'RCLS'.includes(c.t)))continue;
  const dx=Math.max(0,Math.abs(x-m-.5)-.31),dz=Math.max(0,Math.abs(z-n-.5)-.31);
  clear=Math.min(clear,smooth(dx*dx+dz*dz,.016,.37))
 }
 const h=sum/weight;
 // Cross-cut the spine with a second family of folds. Broad changes in
 // direction and prominence keep long ranges from repeating every cell.
 const bend=1.56*sin(.81*u+.46*v)+1.23*cos(.93*v-.38*u);
 const axis=2.37*u+1.29*v+bend+.77*sin(v*2.5)+.34*sin(u*4-v*3);
 const cross=2.76*v-1.8*u-.68*bend+.57*sin(3.3*u);
 const ridge=t=>1-Math.sqrt(.032+sin(t)**2);
 const mix=.48+.31*sin(u*1.12+v*.64);
 const folds=.76+.44*(mix*ridge(axis)+(1-mix)*ridge(cross))
  +.109*sin(1.78*v-.93*u)+.066*cos(6.4*u+4*v)+.022*sin(13*v-10*u);
 return h*folds*clear
}
function hills(group,x0,z0){
 const verts=[],colors=[],normals=[],ids=[],color=new T.Color(),res=12;
 const plain=new T.Color(0x91a953),greens=new T.Color(0x4e7640),scree=new T.Color(0x87816f),snow=new T.Color(0xe9ecdf);
 // One extra sample on each side gives chunks identical border normals.
 const width=res*8+3,heights=new Float32Array(width*width).fill(-1),indices=new Int32Array(width*width).fill(-1);
 function height(i,j){
  const k=(j+1)*width+i+1;
  if(heights[k]<0)heights[k]=relief(x0+i/res,z0+j/res);
  return heights[k]
 }
 function sample(i,j){
  const k=(j+1)*width+i+1;
  if(indices[k]>=0)return indices[k];
  const x=x0+i/res,z=z0+j/res,h=height(i,j),index=verts.length/3;
  const dx=(height(i-1,j)-height(i+1,j))*res*.5,dz=(height(i,j-1)-height(i,j+1))*res*.5;
  const ny=1/Math.sqrt(dx*dx+dz*dz+1);
  normals.push(dx*ny,ny,dz*ny);verts.push(x,h-.009,z);
  const band=h+.048*Math.cos(5*x+8*z)+.034*Math.sin(12*x-7*z);
  color.copy(plain).lerp(greens,T.MathUtils.smoothstep(h,0,.38));
  color.lerp(scree,T.MathUtils.smoothstep(band+.62*(1-ny),.35,1.05));
  color.lerp(snow,T.MathUtils.smoothstep(band+.31*ny,1.23,1.58));
  const bowl=(height(i+1,j)+height(i-1,j)+height(i,j+1)+height(i,j-1)-4*h)*res;
  color.multiplyScalar(1-T.MathUtils.clamp(bowl*.24,-.12,.27));
  colors.push(color.r,color.g,color.b);indices[k]=index;return index
 }
 for(let z=z0;z<z0+8;z++)for(let x=x0;x<x0+8;x++){
  let nearby=false;
  for(let m=x-1;m<=x+1&&!nearby;m++)for(let n=z-1;n<=z+1;n++)if(heightOf(rat(m,n))){nearby=true;break}
  if(!nearby)continue;
  for(let j=(z-z0)*res;j<(z-z0+1)*res;j++)for(let i=(x-x0)*res;i<(x-x0+1)*res;i++){
   const A=height(i,j),B=height(i+1,j),C=height(i,j+1),D=height(i+1,j+1);
   if(Math.max(A,B,C,D)<.009)continue;
   const a=sample(i,j),b=sample(i+1,j),c=sample(i,j+1),d=sample(i+1,j+1);
   if(Math.abs(A-D)<Math.abs(B-C))ids.push(a,c,d,a,d,b);
   else ids.push(a,c,b,b,c,d)
  }
  if(!heightOf(rat(x,z)))continue;
  for(let i=0;i<3;i++){
   const u=x+.5+.34*Math.sin(i*2.2+x+z),v=z+.5+.39*Math.cos(i*2.2+x+z),h=relief(u,v);
   if(h<.72)conifer(u,h-.026,v,.36+i*.058,false,true)
  }
 }
 if(!ids.length)return;
 const geo=new T.BufferGeometry();
 geo.setIndex(ids);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setAttribute('finishId',new T.Uint8BufferAttribute(new Uint8Array(verts.length/3).fill(9),1));
 const mat=new T.MeshLambertMaterial({vertexColors:true});
 const chart=group.parent.userData.frontier;
 mat.onBeforeCompile=shader=>{painted(shader);chart.shade(shader)};
 const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;group.add(mesh)
}
function terrain(scene,x0,z0,clearings){
 const g=new T.Group(),stops=[];g.userData.clearing=clearings.some(([u,v])=>u>=x0-1&&u<=x0+8&&v>=z0-1&&v<=z0+8);scene.add(g);begin(1+x0+z0*RW);hills(g,x0,z0);
 for(let j=z0;j<z0+8;j++)for(let i=x0;i<x0+8;i++){
  const c=rat(i,j);if(!c)continue;
  const x=i+.5,z=j+.5,n=(i*17+j*37+i*j*11)%101;
  const water='RCLS'.includes(c.t);
  if(!water&&!c.town&&!c.ecity&&!c.lair&&clearings.some(([a,b])=>Math.abs(a-i)<=1&&Math.abs(b-j)<=1))continue;
  const banks=[[0,1],[1,0],[-1,0],[0,-1]];
  if(!water&&!c.road&&!c.town&&!c.ecity){
   for(const [a,b] of banks){
    if(!'RCLS'.includes(rat(i+a,j+b)?.t))continue;
    if(n%3!==1)shorePlants(x+a*.49,z+b*.49,a,b,n,.81);
    if(n%7===1)tree(x+a*.159,relief(x+a*.159,z+b*.159)-.012,z+b*.159,.73,3);
    if(n%3===2)for(let k=-1;k<=1;k++){
     const h=.365+.082*Math.cos(k*2+n);
     boulder(x+a*h+k*b*.165,-.018,z+b*h+k*a*.165,.127,.094,.128,(k+n)%3?0xa4a36b:0x788052)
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
   if(n%9===1&&'PfNB'.includes(c.t)&&!c.fort&&!c.ruin&&!c.site&&banks.some(([a,b])=>rat(i+a,j+b)?.road)&&relief(x,z)<.04){
    stops.push([i,j,n]);continue
   }
   if(c.t==='F'||n%17===0){
    for(let a=0;a<(c.t==='F'?3:1);a++){
     const u=x+(a-1)*.268,v=z+(a%2?-.22:.17);
     const y=relief(u,v)-.011;
     if((i+j+a)%3===0)sapling(u,y,v,.58+n*.002,n%8===0);
     else conifer(u,y,v,.62+n*.002,false,true)
    }
   }else if(c.t==='f'||n%5===0){
    const a=.35*Math.sin(i*.64+j*.34),dx=Math.cos(a),dz=Math.sin(a);
    const corner=(u,v)=>{
     const X=x+u*dx+v*dz,Z=z+v*dx-u*dz;
     return [X,.013+relief(X,Z),Z]
    };
    for(let k=-3;k<=3;k++){
     const u=k*.092,L=.262+.04*Math.sin(k*.6+n);
     quad(corner(u,-L),corner(u+.072,-L),corner(u+.072,L),corner(u,L),n%2?0xdab64b:0x769b30)
    }
   }else if(relief(x,z)<.025)meadow(x,z,c.realm==='xia',14)
  }
  const tw=TOWNS.find(t=>t.x===i&&t.y===j);
  if(tw||c.ecity&&rat(i-1,j)?.ecity!==c.ecity&&rat(i,j-1)?.ecity!==c.ecity){
   const id=tw?.id||c.ecity,profile=locality(id);
   const town=new T.Group();g.add(town);town.position.set(i+1,.04,j+1);town.scale.setScalar(profile ? .202+.039*profile.rank:.38);town.scale.y*=profile?1.13:1.19;town.userData.mapTown=true;town.userData.seat=id;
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
 finish(g,false);
 for(const [i,j,n] of stops)waystation(g,i,j,n,relief(i+.5,j+.5));
 return g
}
function road(scene,sc){
 let campKey='';
 const tiles=new Map(),people=new Map(),activity=patrols(scene,sc,relief);
 frontier(scene);floodplain(scene);
 begin(36);box(RW/2,-.4,RH/2,RW+80,.26,RH+80,0x308c8c);
 const sea=finish(scene,false);waterways(scene,sea,RW,RH,(x,z)=>{
  const c=rat(x,z);return c&&!c.town&&!c.ecity&&'RCLS'.includes(c.t)&&c
 },-.14)();
 const ring=new T.Mesh(new T.RingGeometry(.33,.393,32),new T.MeshBasicMaterial({color:0xffda49,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;scene.add(ring);
 const markers=new T.Group();scene.add(markers);
 let pathKey='';
 return (t,x,z,r,az)=>{

  scene.userData.frontier.update();
  const seen=new Set();
  const clearings=aidRoads().filter(m=>m.camp).map(m=>m.path[0]);
  const keyNow=clearings.join('|');
  if(campKey!==keyNow){
   for(const [key,g] of tiles)if(g.userData.clearing||clearings.some(([u,v])=>u>=key%RW-1&&u<=key%RW+8&&v>=Math.floor(key/RW)-1&&v<=Math.floor(key/RW)+8)){dispose(g);tiles.delete(key)}
   campKey=keyNow
  }
  for(let j=Math.floor((z-r)/8)*8;j<=z+r;j+=8)for(let i=Math.floor((x-r)/8)*8;i<=x+r;i+=8){
   if(i<0||j<0||i>=RW||j>=RH)continue;
   const id=i+j*RW;seen.add(id);if(!tiles.has(id))tiles.set(id,terrain(scene,i,j,clearings))
  }
  for(const [id,g] of tiles)if(!seen.has(id)){dispose(g);tiles.delete(id)}
  for(const tile of tiles.values())for(const o of tile.children)if(o.userData.update&&ui.speed&&!ui.modalOpen)o.userData.update(t);
  scene.userData.frontier.flags(tiles,t);
  scene.userData.beginWater();
  const live=new Set();
  const cx=x,cz=z;
  function put(key,x,z,id,size=.62){
   if(!Number.isFinite(x+z)||key!==sc&&Math.hypot(x-cx,z-cz)>r+3)return;
   live.add(key);let a=people.get(key);
   if(!a){
    const g=new T.Group();scene.add(g);g.scale.setScalar(size);a={g};people.set(key,a);
    if(typeof id==='number')a.actor=actor(g,id,1.21);
    else if(id==='cart')Object.assign(a,equip(g,{seed:1}));else if(id==='boat')boat(g);else if(id==='horse')a.rig=horse(g,0);else a.beast=animal(g,id)
   }
   const p=a.g.position,d=Math.hypot(p.x-x,p.z-z);
   if(id==='boat'&&Math.hypot(x-cx,z-cz)<r)scene.userData.wake(x,z,x-p.x,z-p.z);
   if(d>.001)a.g.rotation.y=Math.atan2(p.z-z,x-p.x);
   p.set(x,id==='boat'?-.12:((a.rig||a.beast) ? .006:.035)+relief(x,z),z);
   if(a.axle)drawCart(a,d,size,t*.001);
   else if(a.rig||a.beast){
    a.phase=(a.phase||0)+travelPhase(a.rig||a.beast,d/size);
    if(a.rig)gait(a.rig,a.phase,d>0?1:0,t*.001);
    else animalStride(a.beast,t*.001,a.phase,d>0?1:0)
   }
   if(id==='boat'){
    p.y+=.013*Math.sin(t*.0028+x);
    a.g.rotation.x=.046*Math.sin(t*.0025+z)
   }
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
  activity(t,x,z,r);
  for(const p of frontierPosts().posts){
   const X=p.x+.5,Z=p.y+.5;
   if(Math.hypot(X-cx,Z-cz)>r+2)continue;
   const held=!!fortState(p)?.taken,level=works(p)?.level||0,key='gate-'+p.id+held+level;
   const info={target:{x:X,z:Z,post:p.id},label:p.name};
   live.add(key);
   if(!people.has(key)){
    const g=new T.Group();gateway(g,{...p,level},held);scene.add(g);
    g.position.set(X,relief(X,Z)+.02,Z);g.userData.patrol=info;
    g.rotation.y=Math.atan2(p.b[0]-p.a[0],p.b[1]-p.a[1]);
    g.scale.setScalar(.72);people.set(key,{g})
   }
   const dx=p.b[0]-p.a[0],dz=p.b[1]-p.a[1];
   const count=Math.min(3,defenders(p));
   for(let i=0;i<count;i++){
    const along=.48+.45*Math.sin(t*.0011+i*.29+p.x),side=(i-1)*.33;
    const k=key+'-'+i;
    put(k,X+dx*along+dz*side,Z+dz*along-dx*side,p.r==='jin'?19:p.r==='liao'?18:13,.38);
    if(people.has(k))people.get(k).g.userData.patrol=info
   }
  }
  for(const m of aidRoads())if(m.camp||m.cart||m.follow){
   const [u,v,dx,dz]=flightPosition(m),x=u+.5,z=v+.5;
   if(Math.hypot(x-cx,z-cz)>r+3)continue;
   const info={target:{x,z,refugees:true},label:aidCaption(m)};
   if(m.camp){
    const bag=S.campStock?.[m.to]||{},logs=bag.logs||0,food=loads({cargo:bag})-logs;
    const key=m.id+'-'+m.n+'-'+food+'-'+logs;
    live.add(key);
    if(!people.has(key)){
     const g=new T.Group();pitch(g,m.n,food,logs);scene.add(g);
     g.position.set(x,relief(x,z)+.025,z);g.userData.patrol=info;people.set(key,{g})
    }
    for(let i=0;i<Math.min(6,m.n);i++){
     const angle=t*.00044+i*2.4;
     put(m.id+i,x+.56*Math.sin(angle),z+.25+.31*Math.cos(angle),[9,5,2,3][i%4],i%4===2?.32:.44)
    }
    continue
   }
   if(m.cart)put(m.id,x,z,'cart',.56);
   if(people.has(m.id))people.get(m.id).g.userData.patrol=info;
   for(let j=0;j<headcount(m);j++){
    const row=Math.floor(j/2)*.42,side=(j%2?1:-1)*.55;
    const [sx,sz,hx,hz]=flightPosition(m,row);
    const key=m.id+'-'+j;
    put(key,sx+.5+hz*side,sz+.5-hx*side,13,.53);
    if(people.has(key))people.get(key).g.userData.patrol=info
   }
  }
  for(const p of S.flight||[])if(!p.stay)for(let i=0;i<p.n;i++){
   const [px,pz,dx,dz]=flightPosition(p,i*.52);
   const key='flight-'+p.id+'-'+i,side=(p.id%2?.19:-.19)+(i%2?.06:-.06);
   put(key,px+.5+side*dz,pz+.5-side*dx,[9,5,3,7,2][i%5],i%5===4?.43:.63);
   const a=people.get(key);if(!a)continue;
   a.g.userData.patrol={target:{x:px+.5,z:pz+.5,refugees:true},label:(p.back?'Returning home':'Refugees to '+TOWNS.find(t=>t.id===p.to)?.n)+' · '+p.n}
  }
  for(const [,s] of sc.tmSpr||[])put(s,s.x/32,s.y/32-.25,11);
  // Supply columns have their own route and hand-carried goods.
  for(const [,s] of sc.supSpr||[]){
   put(s.guard,s.guard.x/32,s.guard.y/32-.375,13,.52);
   for(const {w} of s.ppl){
    put(w,w.x/32,w.y/32-.375,5,.47);
    const a=people.get(w);
    if(a?.actor){
     carry(a,[s.g],true);
     for(const arm of a.actor.arms)arm.rotation.z=1.12
    }
   }
   if(s.cart)put(s.cart,s.cart.x/32,s.cart.y/32-.375,'cart',.48)
  }
  for(const [id,s] of sc.cvSpr||[]){
   const c=!s.m.visible&&S.convoys?.find(c=>c.id===id);
   if(!c){put(s,s.h.x/32,s.h.y/32-.25,'cart',.51);continue}
   const [x,z,dx,dz]=convoyPosition(c);
   put(s,x+.5,z+.5,'boat');
   if((dx||dz)&&people.has(s))people.get(s).g.rotation.y=Math.atan2(-dz,dx)
  }
  for(const [,s] of sc.tfSpr||[])for(const p of s.ppl)if(p.visible)put(p,p.x/32,p.y/32-.27,3,.43);
  for(const m of sc.train?.mem||[]){
   const pos=hitch(m,(u+.5)*32,(v+.81)*32,az,(i,j)=>{
    const tile=rat(i,j);return tile&&(tile.road||!('RCLSM'.includes(tile.t)||tile.town||tile.ecity))
   });
   if(pos){
    put(m,pos.x/32,pos.y/32-.31,'cart',.625);
    const wagon=people.get(m);if(!wagon)continue;
    wagon.g.rotation.y=pos.yaw;
    wagon.g.userData.patrol={label:'Horse cart · Cargo',target:{x:pos.x/32,z:pos.y/32-.31,cart:true}};
    carry(wagon,cargo(S.cargo));wagon.goods?.position.set(-.96,.072,0)
   }else if(m.h?.visible)put(m.h,m.h.x/32,m.h.y/32-.31,'horse')
  }
  for(const [k,a] of people)if(!live.has(k)){dispose(a.g);people.delete(k)}
  // Fade map landmarks in front of the travelling party at oblique angles.
  const party=[people.get(sc),...(sc.train?.mem||[]).map(m=>people.get(m))];
  const sin=Math.sin(az),cos=Math.cos(az);
  for(const tile of tiles.values())for(const town of tile.children)if(town.userData.mapTown){
   const cut=party.some(a=>{
    if(!a)return false;
    const X=town.position.x-a.g.position.x,Z=town.position.z-a.g.position.z;
    const front=X*sin+Z*cos;
    return front>-.35&&front<2.45&&Math.abs(X*cos-Z*sin)<1.29
   });
   if(!!town.userData.cut!==cut){
    town.userData.cut=cut;
    for(const o of town.children){
     const mat=o.material;if(!mat)continue;
     mat.transparent=cut;mat.opacity=cut?.19:1;mat.depthWrite=!cut;mat.needsUpdate=true
    }
   }
  }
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
 // The realm camera already tracks the hero unless the player pans or picks an atlas location.
 const illuminate=lighting(scene,sun,amb,mode);
 const precipitation=realm?skyEffects(scene):null;
 const tick=realm?road(scene,sc):court?palace(scene,sc):shop(scene,sc);
 const signs=new Map();
 const overlay=document.createElement('div'),bar=document.createElement('div'),label=document.createElement('span');
 overlay.style.cssText='position:absolute;inset:0;touch-action:none;z-index:1;cursor:pointer';
 bar.style.cssText='position:absolute;bottom:12px;right:52px;max-width:calc(100% - 66px);flex-wrap:wrap;justify-content:flex-end;padding:6px 10px;background:#27160eee;color:#ffe3a7;border:1px solid #ab7434;border-radius:6px;display:flex;gap:6px;align-items:center';
 label.style.cssText='max-width:155px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
 overlay.append(bar);bar.append(label);
 function btn(name,fn){const b=document.createElement('button');b.className='btn';b.textContent=name;b.onclick=fn;bar.append(b)}
 const cm=sc.cameras.main;
 const initial=realm?.93:court?.57:.68;
 let yaw=0,pitch=initial;
 btn('↶',()=>yaw-=Math.PI/6);btn('↷',()=>yaw+=Math.PI/6);
 btn('Reset view',()=>{yaw=0;pitch=initial;scale=1});
 if(realm&&S.armies?.length)bar.style.bottom='78px';
 bar.title='Right-drag or Shift-drag to rotate and tilt. Scroll to zoom.';
 if(realm){btn('Follow',()=>{sc.watchFlight=null;cm.startFollow(sc.heroC,true,.14,.14)});btn('Borders ✓',()=>{borderButton.textContent=scene.userData.frontier.toggle()?'Borders ✓':'Borders'});
 const borderButton=bar.lastElementChild;btn('Atlas',()=>imperialAtlas(ui,2));btn('Map',()=>ui.setZoom(1))}
 else{if(court&&sc.prompt)btn('Approach emperor',()=>sc.prompt.emit('pointerdown'));btn('Return',()=>sc.leave())}
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);
 function ground(e){
  const b=overlay.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-b.left)*2/b.width-1,y:1-(e.clientY-b.top)*2/b.height},cam);
  const p=ray.ray.intersectPlane(plane,new T.Vector3());
  if(realm){
   const units=scene.children.filter(g=>g.userData.patrol&&Math.hypot(g.position.x-p.x,g.position.z-p.z)<7);
   for(const hit of ray.intersectObjects(units,true)){
    let o=hit.object;
    while(o.visible&&o.parent&&!o.userData.patrol)o=o.parent;
    if(!o.visible||!o.userData.patrol)continue;
    const {target,label}=o.userData.patrol;
    return {...target,label}
   }
   for(const group of scene.children)if(group.isGroup){
    for(const o of group.children)if(o.userData.patrol&&Math.hypot(o.position.x-p.x,o.position.z-p.z)<3&&ray.intersectObject(o,true).length){
     const {target,label}=o.userData.patrol;return {...target,label}
    }
    for(const o of group.children)if(o.userData.mapTown&&Math.hypot(o.position.x-p.x,o.position.z-p.z)<5.5&&ray.intersectObject(o,true).length){
     return new T.Vector3(o.position.x-.25,0,o.position.z+.25)
    }
   }
   // March from the high side of the ray to the visible slope before picking.
   for(let y=2.2;y>0;y-=.026){
    const u=y/Math.tan(pitch),x=p.x+u*Math.sin(yaw),z=p.z+u*Math.cos(yaw);
    if(relief(x,z)>=y){p.x=x;p.z=z;break}
   }
  }
  return p
 }
 let drag,scale=1,w=0,h=0;
 overlay.oncontextmenu=e=>e.preventDefault();
 overlay.onwheel=e=>{e.preventDefault();if(ui.modalOpen)return;const k=e.deltaY<0?1.25:.8;if(realm)ui.setZoom(ui.zoom*k);else scale=Math.max(.7,Math.min(2.1,scale*k))};
 overlay.onpointerdown=e=>{
  if(ui.modalOpen||e.target!==overlay&&!e.target.dataset.seat)return;
  overlay.setPointerCapture(e.pointerId);drag={seat:e.target.dataset.seat,x:e.clientX,y:e.clientY,sx:cm.scrollX,sy:cm.scrollY,yaw,pitch,orbit:!realm||e.button===2||e.shiftKey}
 };
 overlay.onpointercancel=()=>drag=null;
 overlay.onpointermove=e=>{
  if(!drag&&!realm)return;
  if(!drag){
   const p=ground(e),c=rat(Math.floor(p.x),Math.floor(p.z));
   const map=territory(),i=Math.floor(p.x),j=Math.floor(p.z),r=map.at(i,j);
   const site=map.sites.find(t=>t.id===(e.target.dataset.seat||c?.town||c?.ecity||map.district(i,j)));
   if(e.target.dataset.seat&&site){label.textContent=seatTitle(site)+' · '+stateNames[map.owners.get(site.id)];return}
   label.textContent=p.label||(site&&r!=='sea'?seatTitle(site)+' · ':'')+stateNames[r];return
  }
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>5||drag.moved){
   drag.moved=true;
   if(drag.orbit){
    yaw=drag.yaw-dx*.008;pitch=Math.min(1.49,Math.max(realm?.48:.215,drag.pitch+dy*.005));return
   }
   const u=dx*64*cam.right/w,v=dy*64*cam.top/h/Math.sin(pitch);
   sc.watchFlight=null;cm.stopFollow();cm.setScroll(drag.sx-u*Math.cos(yaw)-v*Math.sin(yaw),drag.sy+u*Math.sin(yaw)-v*Math.cos(yaw))
  }
 };
 overlay.onpointerup=e=>{
  const d=drag;drag=null;if(!d||d.moved||ui.modalOpen)return;
  const seat=realm&&d.seat&&territory().sites.find(t=>t.id===d.seat);
  const p=seat?{x:seat.x+.75,z:seat.y+1.25}:ground(e);
  if(realm&&p.post&&e.button===0&&!ui.asel?.length){bus.emit('inspectCrossing',p.post);return}
  if(realm&&p.refugees){ui.tab='realm';ui.refresh();window.autoPanel(false);return}
  if(realm&&p.cart&&e.button===0){bus.emit("cartClick");return}
  if(realm){sc.travelClick({button:e.button,event:e},{x:p.x*32,y:p.z*32});return}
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
  hide(){overlay.remove();canvas.style.display='none';cm.visible=true;scene.userData.frontier?.dispose();dispose(scene)},
  render(time){
   if(w!==el.clientWidth||h!==el.clientHeight){
    w=el.clientWidth;h=el.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(Math.min(Math.max(1,devicePixelRatio),1.5,2560/w));renderer.setSize(w,h)
   }
   if(!w||!h)return;
   if(realm)cm.preRender();
   const x=realm?cm.midPoint.x/32:0,z=realm?cm.midPoint.y/32:court?2.2+(sc.hero.y-sc.throne)*.0021:0;
   const angle=pitch;
   sc.viewYaw=yaw;
   const half=realm?Math.min(14,Math.max(7,h/64))/ui.zoom:court?Math.max(5.3,10.3*h/w)/scale:Math.max(3.65,5.5*h/w)/scale;
   cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right;
   const y=realm?.18:court?1.17:.92;
   cam.position.set(x+54*Math.sin(yaw)*Math.cos(angle),y+54*Math.sin(angle),z+54*Math.cos(yaw)*Math.cos(angle));cam.lookAt(x,y,z);cam.updateProjectionMatrix();
   if(!realm||Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>2){
    sun.position.set(x-9,17,z+9);sun.target.position.set(x,0,z);renderer.shadowMap.needsUpdate=true
   }
   precipitation?.(time,weather(),x,z,cam.right+5);
   tick(time,x,z,Math.ceil(Math.hypot(cam.right,half/Math.sin(angle))+2),yaw);
   if(realm){
    cam.updateMatrixWorld();
    scene.userData.frontier.labels(overlay,cam);
    scene.userData.labels(overlay,cam);
    const seen=new Set();
    for(const p of aidRoads()){
     const [u,v]=flightPosition(p),pt=new T.Vector3(u+.5,relief(u+.5,v+.5)+1.23,v+.5).project(cam);
     if(Math.abs(pt.x)>1||Math.abs(pt.y)>1)continue;
     const total=p.camp||p.cart||p.follow?1:roadCount(S.flight,p);if(!total)continue;
     seen.add(p.id);
     let span=signs.get(p.id);
     if(!span){
      span=document.createElement('span');signs.set(p.id,span);overlay.append(span);
      span.style.cssText='position:absolute;pointer-events:none;transform:translate(-50%,-100%);padding:3px 7px;font:600 13px Georgia;background:#382319ed;color:#ffe7ac;border:1px solid #caa062;border-radius:3px'
     }
     span.textContent=aidCaption(p,total);
     span.style.left=(pt.x+1)*50+'%';span.style.top='calc('+(1-pt.y)*50+'% - '+(p.follow?26:0)+'px)'
    }
    for(const [id,span] of signs)if(!seen.has(id)){span.remove();signs.delete(id)}
   }
   if(!realm&&!court){
    const stock=sc.kind==='warehouse'&&sc.sourceBuilding?.st;
    label.textContent=['manor','house'].includes(sc.kind)?sc.roomName:sc.roomName+' · '+(stock?Object.values(stock).reduce((n,q)=>n+q,0)+' goods':(GN[sc.good]||sc.good)+' '+(sc.qty()??''))
   }
   scene.userData.pixelHeight=canvas.height;illuminate(time,cam);scene.userData.reflect?.(renderer,cam,time);present(renderer,scene,cam)
  }
 }
}
