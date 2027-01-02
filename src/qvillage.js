import * as GFX from './gfx.js';
import {travelPhase} from './qmodels.js';
import {waterways,shorePlants} from './water3d.js';
import {locality} from './settlements.js';
import {residence,tradeFront,streetEdge} from './hamlets3d.js';
import {equip,routes,travel,hitch,drawCart,gait} from './traffic3d.js';
import {curtain,gatehouse,postern} from './fort3d.js';
import {present} from './brush3d.js';
import {DAY_S} from './trade.js';
import {goods,carry,cargo,deposit} from './goods3d.js';
import {lighting} from './light3d.js';
import {conifer,boulder,paving,ground,sapling,sprout,outcrop,meadow} from './qmodels.js';
import {sync as syncCapital} from './capitalart.js';
import {streetBuilding,localHouse,wardHouse} from './regional3d.js';
import {skyEffects} from './qmodels.js';
import {now as weather} from './weather.js';
import {cropStage} from './q3/crops.js';
// Qingshui is rendered from the live town grid. Phaser remains the simulation clock.
import * as T from 'three';
import * as VEN from './venues.js';
import {streets} from './streets.js';
import {S,bus} from './state.js';
import {ui,armyModal} from './ui.js';
import {B,GN} from './data.js';
import {W,H,at,blds,isW,builders,porters,gatherers,outOf,place,why,door} from './town.js';

import {crowd,TOUCH} from './crowd3d.js';
import {furnish} from './interiors3d.js';
import {BIG} from './art.js';
import * as FAM from './family.js';
import {stride,boat,cart,animal,horse,box,tree,house,clump,person,tube,lantern,begin,finish} from './qmodels.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wood=0x824726,rock=0xa29c8d;
function remove(o){
 o.removeFromParent();o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
}
function block(scene,x0,z0,p){
 const group=new T.Group();scene.add(group);begin(1+x0+W*z0);
 const song=S.visiting==='kaifeng',liao=S.visiting==='yanjing';
 // A wooded far bank frames the northern moat beyond the playable grid.
 if(z0===0&&streets[S.visiting]){
  const winter=S.visiting==='dongjing';
  for(let i=x0;i<x0+8;i++){
   const z=-3.6+.58*Math.sin(i*.49)+.31*Math.sin(i*1.73);
   boulder(i+.5,-.32,z,1.95,.69,1.81,winter?0xe2e5e2:liao?0x989247:0x73903e);
   if(i%2===0)tree(i+.42,.18,z,1.81+.81*Math.sin(i*2)**2,winter?2:liao?4:i%6?3:1);
   else sapling(i+.41,.23,z+.56,1.34,song&&i%3===0);
   if(i%2===1)tree(i+.16,.04,z-1.36,2.4+.65*Math.sin(i*.57),winter?2:liao?4:0)
  }
 }
 const avenue=song?[0xe2cfac,0xd6bf9e,0xe0c9ab,0xd7c7ae]:liao?[0xcfaf79,0xcdb27f,0xd2b380,0xceae79]:[0xd8ba8c,0xd8bb91,0xe2c499,0xd9b987];
 for(let z=z0;z<Math.min(z0+8,H);z++)for(let x=x0;x<Math.min(x0+8,W);x++){
  const snowy=S.visiting==='dongjing',c=at(x,z),X=x+.5,Z=z+.5,n=((x+1)*731+z*347+x*z*57)%97;
  if(isW(c)){
   if(c.wharfCanal){
    // Masonry revetments, short timber landings and paired lantern posts.
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const bank=at(x+dx,z+dz);if(!bank||isW(bank))continue;
     const u=X+dx*.478,v=Z+dz*.478,dxw=Math.abs(dx);
     box(u,-.255,v,dxw?.081:1,.279,dxw?1:.081,0x776c60);
     for(const a of [-.25,.25])box(u+a*dz,.022,v+a*dx,dxw?.108:.48,.063,dxw?.48:.108,snowy?0xdce1e5:0xb7a690);
     if(c.road)continue;
     if(z%4===0&&dx){
      for(let i=-3;i<=3;i++)box(u,-.087,v+i*.129,.33,.066,.119,0x94603b);
      for(const i of [-1,1])tube([u-dx*.099,-.22,v+.375*i],[u-dx*.099,.154,v+.375*i],.049,wood,7)
     }
     if(dx&&z%5===2){
      tube([u,0,v],[u,1.41,v],.044,wood);
      box(u,1.36,v,.116,.061,.483,wood);
      for(const i of [-1,1])lantern(u,1.127,v+i*.163,.094)
     }
    }
   }
   if(c.road||c.bridge){
    const across=c.wharfCanal?x===54:at(x-1,z)?.road||at(x+1,z)?.road;
    for(let i=-2;i<=2;i++)box(X+(across?i*.2:0),-.06,Z+(across?0:i*.2),across?.19:1,.105,across?1:.19,song?0xbab3a2:0xc0905b);
    for(let s of [-1,1]){
    const u=X+(across?0:s*.48),v=Z+(across?s*.48:0);
    box(u,.173,v,across?1:.065,.062,across?.065:1,song?0xd6cdb8:wood);
    for(const i of [-.37,0,.37])box(u+(across?i:0),.037,v+(across?0:i),.085,.244,.085,song?0xede4cd:wood)
   }
   }
   continue
  }
  if(c.bi<0&&!c.capb&&(c.rare||c.ore)){
   ground(X,-.36,Z,1,.36,1,snowy?0xe0e9ec:0x9c9e62);deposit(c,X,Z);continue
  }
  if(c.capb||c.road){
   if(liao||snowy){
    ground(X,-.34,Z,1,.35,1,liao?avenue[n%4]:[0xbd9870,0xb59672,0xc1a17d,0xb99a73][n%4]);
    for(let i=-1;i<=1;i++)clump(X+i*.28,.013,Z+.25*Math.sin(i*17+n),.099,.017,.064,snowy&&n%5===0?0xe1e1d9:0xb38e67);
    continue
   }
   if(p&&p.rank<2){
    ground(X,-.348,Z,1,.36,1,[0xcaa476,0xc6a172,0xd4af80,0xc8a576][n%4]);
    for(const side of [-1,1])box(X+(at(x+1,z)?.road?0:side*.189),.011,Z+(at(x+1,z)?.road?side*.189:0),at(x+1,z)?.road?.957:.041,.006,at(x+1,z)?.road?.041:.957,0xb0885c)
   }else paving(X,Z,p&&!p.wealth?0xa19881:p?.north?0xc2ab84:avenue[n%4]);
   if(p&&c.road&&!c.capb&&c.bi<0){
    const bank=isW(at(x+1,z))?1:isW(at(x-1,z))?-1:0;
    const side=bank||(!at(x+1,z)?.road&&at(x+1,z)?.bi<0?1:0);
    if(side)streetEdge(p,X+side*.446,Z,n,bank)
   }
   if(n%7===2)for(let i=0;i<4;i++)clump(x+.114+.18*i,.021,z+.14+.09*Math.cos(n*i),.047,.013,.021,song?0xe99599:0xaa9049);
   continue
  }
  const turf=p?.north?0xb5a453:liao?0xb9a856:0x9ab454;
  ground(X,-.36,Z,1,.36,1,snowy?0xdce8ec:c.bi>=0?0xb59e6b:turf);
  if(c.bi>=0)continue;
  if(c.stump){
   tube([X,0,Z],[X,.21,Z],.19,wood,8,.145);
   tube([X,.21,Z],[X,.223,Z],.123,0xd5a364,8);continue
  }
  if(!snowy)meadow(X,Z,liao,n%3?9:21);
  const along=at(x+1,z)?.road||at(x-1,z)?.road;
  if(p&&along&&c.t==='G'&&n%6===0)tree(X,0,Z,1.58+n*.004,p.north?4:p.tea||p.plan==='canal'?3:1);
  else if(song&&along&&n%7===0){
   tube([X,0,Z],[X,1.76,Z],.052,wood);
   box(X,1.61,Z,.787,.079,.081,wood);
   for(const side of [-1,1])lantern(X+side*.302,1.34,Z,.126)
  }else if(song&&n<8)tree(X,0,Z,1.56+n*.057,n%2?1:3);
  else if(liao&&n<8)tree(X,0,Z,1.47+n*.054,4);
  else if(snowy&&n<9){
   tree(X,0,Z,1.51+n*.048,2);
  }else if(snowy){
   if(n%5===0)clump(X,0,Z,.449,.067,.37,0xfafafa)
  }else if(c.t==='F'){
   if(n<21)tree(X,0,Z,1.35+n*.039,n%9===0?1:0);
   else if(n<68)sapling(X,.01,Z,1.04+n*.006,n%11===0)
  }else if(c.t==='H'||c.t==='K'||c.t==='M'){
   // Hills rise toward the heart of each range. A few broad peaks stand over the crags, only where nothing lies
   // close behind them to be hidden.
   const high=(i,j)=>{const o=at(i,j);return !o||'HKM'.includes(o.t)};
   let depth=1;
   while(depth<4&&high(x-depth,z)&&high(x+depth,z)&&high(x,z-depth)&&high(x,z+depth))depth++;
   const swell=.5+.5*Math.sin(x*.61+1.3*Math.sin(z*.43))*Math.cos(z*.57-x*.22);
   const open=[1,2,3,4,5].every(k=>high(x,z-k)&&high(x-1,z-k)&&high(x+1,z-k));
   if(open&&depth>2&&n%9===2){
    const h=1.7+1.5*swell+n*.006;
    boulder(X,h*.2,Z,1.46,h*.55,1.27,0x6c7657);
    boulder(X+.22,h*.52,Z-.16,.93,h*.55,.86,0x7d8272);
    boulder(X-.4,h*.38,Z+.34,.6,h*.43,.61,0x868a74);
    boulder(X+.3,h*.9,Z-.2,.47,h*.24,.45,c.t==='M'?0xb9beb0:0x8e937d)
   }else if(depth>1&&n%4===1)conifer(X,.02,Z,1.25+.7*swell,false,true);
   else outcrop(X,Z,(.5+.17*depth+.62*swell*(depth-1)/3)*(open?1.12:.86)+n*.003,c.t==='M')
  }else if(n<16){
   clump(X,.054,Z,.23,.145,.23,0x738e30);
   for(let j=-1;j<=1;j++)clump(X+j*.1,.18,Z,.044,.04,.047,n%2?0xffec99:0xffbfc2)
  }
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]])if(isW(at(x+dx,z+dz))){
   if(c.t==='C'||song||c.road){
    for(let i=0;i<2;i++)for(let j=-1;j<=1;j++){
     const u=(j+i*.06)/3;
     box(X+dx*.46+u*dz,-.26+.162*i,Z+dz*.46+u*dx,dx?.161:.322,.155,dz?.161:.322,(n+i+j)%2?rock:0xb1a68e)
    }
   }else{
    for(let i=-2;i<=2;i++){
     const t=.51+.06*Math.sin(n+i*4);
     boulder(X+t*dx+i*.17*dz,-.091,Z+t*dz+i*.17*dx,.197,.154,.19,i%2?0x90805c:0x7d8957)
    }
   }
   if(!snowy&&n%3!==0&&!at(x+dx,z+dz).bridge)shorePlants(X+dx*.556,Z+dz*.556,dx,dz,n);
   if(!snowy&&n%3===2){
    for(let k=-1;k<=1;k++){
     const u=X+dx*.53+dz*k*.11,v=Z+dz*.53+dx*k*.11;
     tube([u,-.15,v],[u+.059,.28+k*.059,v],.029,0x829239,4,.009);
     clump(u+.059,.28+k*.059,v,.049,.091,.045,song?0xffc7cb:0xcd9747)
    }
   }
   if(!snowy&&n>16&&n%(song?4:11)===1)tree(X,0,Z,1.74,liao?4:3);
   for(let j=-1;j<=1;j++)clump(X+.39*dx+dz*j*.24,.06,Z+.39*dz+dx*j*.24,.14,.12+(j+1)*.045,.15,snowy?0xf5ffff:0x83a140)
  }
 }
 finish(group);
 return group
}
export function building(scene,b,inside,p=locality(),live=true){
 const g=new T.Group(),w=b.w,d=b.h,k=b.k,kind=B[k].kind;
 scene.add(g);g.position.set(b.x+w/2,0,b.y+d/2);begin(57+b.id);
 if(inside&&live&&!b.site&&BIG[b.k]){
  g.userData.roomTick=furnish(g,{w,d,kind:k,building:b});return g
 }
 const civic=['yamen','temple','pagoda','manor','academy','clanhall'].includes(k);
 const farm=['wheat','soy','greens','tea','pepper','mulberry','paddy','lotus'].includes(k);
 const shop=kind==='service'||kind==='make';
 const store=kind==='store';
 box(0,.003,0,w-.06,.055,d-.06,farm?0x836437:0xb9a588);
 if(b.site){
  for(const s of [-1,1])for(const t of [-1,1])box(s*w*.4,.05,t*d*.4,.105,1.2,.105,wood);
  for(let i=0;i<=Math.floor(4*b.site.prog);i++)box(0,.1+i*.22,-d*.4,w*.84,.19,.15,wood);
  for(let i=0;i<4;i++)box(0,.1+i*.095,d*.25,w*.57,.08,.23,0xbd8849)
 }else if(farm){
  const stage=cropStage(b,S.m),ripe=stage===3;
  if(k==='paddy'||k==='lotus')box(0,.056,0,w-.14,.018,d-.14,0x58847e);
  for(let i=0;i<w*4;i++)for(let j=0;j<d*4;j++){
   const x=(i+.5)/4-w/2,z=(j+.5)/4-d/2,h=[.024,.067,.136,.197,.04][stage]*(1+((i+j)%3)*.13);
   if(stage>0&&stage<4)sprout(x,z,h,k,ripe);
   else clump(x,.07+h,z,.051,h,.05,stage===0?0xb89459:0xbe913e);
   if(ripe&&['pepper','lotus'].includes(k))clump(x,.07+2*h,z,.064,.065,.061,k==='pepper'?0xe0471c:0xffb3ce)
  }
 }else if(k==='well'){
  tube([0,0,0],[0,.52,0],.45,rock,10);tube([0,.52,0],[0,.54,0],.33,0x215567,10);
  for(const s of [-1,1])box(.41*s,.42,0,.06,.68,.06,wood);
  box(0,1.1,0,.97,.058,.08,wood)
 }else if(inside&&k==='house'){
  for(let j=0;j<9;j++)box(0,.055,d*((j+.5)/9-.5),w-.09,.036,d/9-.018,j%2?0xbc8355:0xb77c51);
  for(const s of [-1,1]){
   box(s*(w/2-.09),.09,0,.1,.54,d-.08,wood);
   for(const a of [-1,1])box(s*(w/2-.11),.09,a*(d/2-.13),.14,.66,.14,0xa22e22)
  }
  box(0,.09,-d*.46,w-.16,.28,.11,wood);
  box(-w*.28,.09,-.14,.85,.23,1.62,wood);box(-w*.28,.32,-.14,.8,.085,1.49,0xd9ac6a);
  box(-w*.28,.41,-.67,.64,.1,.27,0xffefcf);
  box(.48,.09,.12,.66,.33,.63,0x743f21);clump(.5,.49,.18,.12,.1,.12,0xffedca);
  for(const j of [-1,1])box(.48,.09,.12+j*.55,.34,.19,.27,wood)
 }else if(inside){
  box(0,.05,-d*.46,w,.93,.14,wood);
  for(let s of [-1,1]){
   box(s*(w/2-.12),.05,0,.13,.59,d,0xc9af8a);
   for(let j=0;j<3;j++)box(s*w*.355,.18+.36*j,0,.48,.075,d*.72,wood);
   for(let z of [-1,1])box(s*w*.355,.06,z*d*.35,.08,1.17,.08,wood)
  }
  let i=0;
  for(const [key,count] of Object.entries({...b.st,...b.inv}))if(count>0){
   for(let n=0;n<Math.min(4,Math.ceil(count/5))&&i<24;n++,i++){
    const row=Math.floor(i/2);
    goods(key,(i%2?1:-1)*w*.355,.255+Math.floor(row/4)*.36,(row%4-1.5)*d*.15,.96)
   }
  }
  box(0,.07,-d*.23,w*.32,.43,.45,wood)
 }else if(k==='yard'){
  for(const s of [-1,1])box(s*w*.46,.07,0,.08,.53,d,wood);
  const stock=Object.entries(b.st||{}).filter(([,n])=>n>0);
  let i=0;
  for(let tier=0;tier<4&&i<18;tier++)for(const [key,n] of stock){
   if(n<=tier*4||i>=18)continue;
   goods(key,(i%3-1)*w*.274,.065+Math.floor(i/9)*.33,(Math.floor(i/3)%3-1)*d*.27,1.16);i++
  }
 }else if(p&&k==='house'){
  residence(p,b)
 }else if(k==='market'||k==='nightmkt'){
  for(const s of [-1,1]){
   const x=s*w*.257;
   for(const j of [-1,1])box(x+j*w*.177,.06,-.25,.085,1.16,.09,wood);
   for(let i=0;i<7;i++)box(x+(i-3)*w*.061,1.24,-.25,w*.061,.09,1.36,i%2?0xffdeb0:s>0?0xad3926:0x316763);
   box(x,.07,.07,w*.4,.39,.61,wood);lantern(x,.97,.35,.12);
   if(p&&!p.wealth){
    for(let j=0;j<4;j++)box(x,.481+j*.134,.35,w*.39,.119,.055,j%2?0x78513e:0x926547);
    continue
   }
   const stock=Object.keys(b.st||{}).filter(g=>b.st[g]>0);
   if(p?.wealth===2&&stock.length)goods(stock[0],x,.693,.123,.722);
   for(let i=-1;i<=1;i++)goods(stock[(i+1)%stock.length]||(s>0?['wine','tea','silk']:['greens','rice','fish'])[i+1],x+i*w*.115,.47,.16,Math.min(.94,w*.26))
  }
 }else{
  const high=civic||k==='inn'||b.l>=2||p&&p.rank>=3&&(shop||store)&&b.id%3!==0;
  if(localHouse(p?.region||S.visiting,w,d,high,civic,k,b.id,p)){finish(g);return g}
  const front=d*.23;
  box(0,.16,front,.66,1,.19,0x582820);
  for(const s of [-1,1]){
   box(s*.34,.16,front+.08,.072,1.05,.11,0xa63621);
   if(w>2&&k!=='house')lantern(s*.51,1.01,front+.16,.108)
  }
  box(0,.06,d*.35,.94,.09,.44,rock);
  if(p&&(shop||store||civic||['wharf','port','fishery','ranch','stable'].includes(k))){
   const g=b.ore||B[k].out||p.products[b.id%p.products.length];
   tradeFront(p,b,typeof g==='string'?g:p.products[0])
  }else if(shop){
   for(const s of [-1,1]){
    box(s*w*.31,.09,d*.36,.54,.32,.42,wood);
    for(let i=-1;i<=1;i++)clump(s*w*.31+i*.17,.47,d*.36,.109,.124,.13,[0xc64423,0x8bb849,0xe0ae34][i+1])
   }
  }
  if(!p&&(store||kind==='make'))for(let i=0;i<3;i++)box(-w*.37,.08+(i===2?.34:0),d*(i===1?.24:.36),.37,.34,.36,0x97522e);
  if(['kiln','smithy','tilekiln'].includes(k))box(w*.26,.1,-.25,.45,2.18,.45,0x765144);
  if(k==='house'&&w>=3)tree(w*.36,.07,d*.31,.77,1)
 }
 finish(g);return g
}
function role(p){
 const job=p?.job||'';
 if(p?.female)return /weav|tea/.test(job)?2:9;
 return /farmer|hunter/.test(job)?0:/boat/.test(job)?1:/monk/.test(job)?4:/porter|courier/.test(job)?5:/scribe|scholar/.test(job)?6:/merchant/.test(job)?11:7
}
function actorTemplate(id){
 const g=new T.Group(),a=person(g,id,0,0,0,1.22);
 a.head.name='head';a.body.name='body';a.arms.forEach((v,i)=>v.name='arm'+i);a.legs.forEach((v,i)=>v.name='leg'+i);
 return g
}
// Where an eave, stall, tree or crowd stands in front of the hero, the covered part of the figure shows through
// faintly in its own colours. After the hero is drawn, a second copy goes in at the very front of the depth range:
// first depth alone, so the parts of the body cover each other properly, then the paint at part strength. Over the
// part already in plain sight that lays a colour on the same colour, so nothing changes there.
const heroPaint=new Map(),SEEN=.72;
function inFront(m,from){
 m.onBeforeCompile=(shader,renderer)=>{
  from?.onBeforeCompile(shader,renderer);
  const end=shader.vertexShader.lastIndexOf('}');
  shader.vertexShader=shader.vertexShader.slice(0,end)+' gl_Position.z=gl_Position.z*.005-gl_Position.w*.99;\n}'
 };
 m.customProgramCacheKey=()=>'in-front'+(from?from.onBeforeCompile.toString():'');
 return m
}
const mask=inFront(new T.MeshBasicMaterial({transparent:true,colorWrite:false}));
function throughWalls(g,id){
 const parts=[];g.traverse(o=>{if(o.isMesh&&o.geometry.attributes.finishId)parts.push(o)});
 for(const o of parts){
  const from=o.material,key=id+':'+from.uuid;
  if(!heroPaint.has(key)){
   const m=from.clone();m.onBeforeCompile=from.onBeforeCompile;m.transparent=true;
   const faint=inFront(from.clone(),from);faint.transparent=true;faint.opacity=SEEN;faint.depthWrite=false;
   heroPaint.set(key,[m,faint])
  }
  const [solid,faint]=heroPaint.get(key);
  o.material=solid;o.renderOrder=10;
  for(const [paint,order] of [[mask,11],[faint,12]]){
   const copy=new T.Mesh(o.geometry,paint);copy.renderOrder=order;copy.receiveShadow=o.receiveShadow;copy.raycast=()=>{};o.add(copy)
  }
 }
}
function describe(b){return B[b.k].n+(b.site?' · '+Math.round(b.site.prog*100)+'%':'')}
export function createVillage(){
 const el=document.getElementById('view'),canvas=document.createElement('canvas');
 canvas.id='qingshui3d';canvas.style.cssText='position:absolute;inset:0;touch-action:none;display:none;z-index:1';
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
 el.appendChild(canvas);
 // Nearest first, and the ground last, so that most of what a roof covers is never shaded.
 renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id);
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-12,12,8,-8,.1,170);
 const sun=new T.DirectionalLight(0xffead3,2.2),sky=new T.HemisphereLight(0xfff8e7,0xa3b4d4,1.68);
 scene.add(sun,sun.target,sky);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:90});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.023;
 const water=new T.Mesh(new T.PlaneGeometry(160,140),new T.MeshStandardMaterial({color:0x298a89,roughness:.57}));
 water.renderOrder=2;water.rotation.x=-Math.PI/2;water.position.set(W/2,-.18,H/2);scene.add(water);
 const precipitation=skyEffects(scene),illuminate=lighting(scene,sun,sky,'town');
 const updateWater=waterways(scene,water,W,H,(x,z)=>isW(at(x,z))&&at(x,z),-.18);
 const hint=document.createElement('div');hint.style.cssText='position:absolute;bottom:62px;left:50%;transform:translateX(-50%);padding:6px 11px;background:#291913ed;border:1px solid #c8995c;color:#ffe8b3;border-radius:5px;pointer-events:none;display:none;z-index:2';el.append(hint);
 const guide=document.createElement('div');guide.style.cssText='position:absolute;right:48px;bottom:14px;display:none;gap:5px;z-index:2';el.append(guide);
 const people=crowd(scene);
 const ray=new T.Raycaster();ray.layers.enable(TOUCH);
 const plane=new T.Plane(new T.Vector3(0,1,0),0);
 const cursor=new T.Mesh(new T.BoxGeometry(1,.065,1),new T.MeshBasicMaterial({color:0xffbe46,transparent:true,opacity:.46,depthWrite:false,depthTest:false}));cursor.renderOrder=20;
 cursor.visible=false;cursor.userData.noMirror=true;scene.add(cursor);
 const shadeGeo=new T.CircleGeometry(.45,24),shadeMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 p;void main(){p=uv-.5;vec4 at=vec4(position,1.);\n#ifdef USE_INSTANCING\nat=instanceMatrix*at;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*at;}',
  fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.082,.047,.018,.53*(1.-smoothstep(.08,.5,length(p))));}'
 });
 const templates=new Map(),actors=new Map(),blocks=new Map(),buildings=new Map();
 const px=new T.Vector3();
 let tilt=null,selected=null;
 let sc=null,town=null,active=false,focus=true,cx=0,cz=0,az=.19,level=2.4,target=2.4;
 let lowGfx=null,ghostTool=null,ghost=null,lastW=0,lastH=0,lastCheck=-1,stamp=0,drag=null,dirty=true,frame=0;
 function button(text,fn){
  const btn=document.createElement('button');btn.textContent=text;btn.style.cssText='background:#482917eb;color:#ffe5b4;border:1px solid #d5a85c;border-radius:5px;padding:6px 10px;font-size:13px';btn.onclick=()=>{if(!ui.modalOpen)fn()};guide.append(btn);return btn
 }
 // A sign over the door of the ruler's hall, and one over any other door the hero stands at.
 const sign=document.createElement('button');sign.className='mtag capital door';sign.style.display='none';el.append(sign);
 sign.onclick=()=>{if(!ui.modalOpen&&sign.venue){enterLocal(sign.venue);focus=true}};
 const spot=new T.Vector3();
 function doorSign(){
  const near=sc.inside||!streets[S.visiting]?null:VEN.nearby(sc),d=near||!sc.inside&&sc.venues?.find(d=>d.room<0);
  sign.venue=d;
  if(d){spot.set(d.px/32,near?1.15:1.5,d.py/32-.5).project(cam)}
  if(!d||ui.tool||Math.abs(spot.x)>.96||Math.abs(spot.y)>.9){sign.style.display='none';return}
  const text=near?'Press E: '+d.name:d.name;if(sign.textContent!==text)sign.textContent=text;
  sign.style.display='';sign.style.left=(spot.x+1)*50+'%';sign.style.top=(1-spot.y)*50+'%'
 }
 // Use the normal walking path for district shortcuts so passing through
 // the gates, local encounters and player control all remain intact.
 const visit=document.createElement('select');visit.setAttribute('aria-label','Walk to district');
 visit.style.cssText='background:#482917ed;color:#ffe5b4;border:1px solid #d5a85c;border-radius:5px;padding:5px;font-size:13px;max-width:155px';
 guide.append(visit);
 visit.onchange=()=>{
  const value=visit.value;visit.selectedIndex=0;visit.blur();
  if(!value||ui.modalOpen)return;
  if(value==='court'){const hall=sc.venues?.find(d=>d.room<0);if(hall)VEN.enter(sc,hall);focus=true;return}
  const [x,y]=value.split(',').map(Number),path=sc.pathTo(x,y);
  if(!path){ui.toast('No open route to that district');return}
  sc.hpath=path;sc.onArrive=null;sc.cameras.main.startFollow(sc.heroC,true,.15,.15);
  focus=true;ui.setZoom(1)
 };
 const inspectRoom=button('Room view',()=>{
  const b=sc.inside||selected;
  if(!b||b.site||S.town.bl[b.id]!==b)return;
  const data=VEN.localRoom(b,B[b.k].n);
  if(sc.inside===b){data.px=sc.hp.x;data.py=sc.hp.y}
  else{
   const step=door(b);if(step){data.px=step[0]*32+16;data.py=step[1]*32+28}
  }
  VEN.enter(sc,data)
 });
 inspectRoom.hidden=true;
 guide.title='Drag to pan. Right or Shift drag to orbit and tilt. Scroll to zoom.';
 Object.assign(guide.style,{flexWrap:'wrap',maxWidth:'calc(100% - 55px)',justifyContent:'flex-end'});
 const orbit=document.createElement('input'),heading=document.createElement('output');
 orbit.type='range';orbit.min='0';orbit.max='360';orbit.step='1';
 orbit.setAttribute('aria-label','Village camera angle');
 orbit.style.cssText='width:clamp(80px,12vw,180px);accent-color:#efb75d;cursor:ew-resize';
 heading.style.cssText='color:#ffe5b4;min-width:4ch;text-align:right;font:13px monospace';
 const dial=document.createElement('label');
 dial.style.cssText='display:flex;align-items:center;gap:5px;padding:4px 8px;background:#382014eb;color:#ffe5b4;border:1px solid #d5a85c;border-radius:5px;font:13px Georgia';
 dial.append('Orbit',orbit,heading);guide.append(dial);
 orbit.oninput=()=>{if(!ui.modalOpen)az=+orbit.value*Math.PI/180};
 orbit.onkeydown=e=>e.stopPropagation();
 const turnKeys=new Set();
 window.addEventListener('keydown',e=>{
  if(!active||ui.modalOpen||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
  if(['BracketLeft','BracketRight'].includes(e.code))turnKeys.add(e.code)
 });
 window.addEventListener('keyup',e=>turnKeys.delete(e.code));
 window.addEventListener('blur',()=>{turnKeys.clear();drag=null});
 dial.title='Drag through 360° or hold [ and ] to rotate';
 button('Reset view',()=>{focus=true;tilt=null;az=streets[S.visiting]?.058:.19;target=ui.zoom});
 button('Realm',()=>ui.setZoom(0));button('Follow',()=>{focus=true;target=2.6});button('↶',()=>az-=.35);button('↷',()=>az+=.35);
 function clear(){
  for(const {group} of [...blocks.values(),...buildings.values()])remove(group);
  blocks.clear();buildings.clear();for(const a of actors.values())if(a.vehicle)remove(a.g);else {carry(a,[]);a.g.removeFromParent()}actors.clear()
 }
 // Door paths can be rerouted. Keep architecture on its original survey.
 let district,profile;
 function enterLocal(d){
  if(d.target){
   const b=d.target;
   sc.interactWorld({x:(b.x+b.w/2)*32,y:(b.y+b.h/2)*32},0,true)
  }else VEN.enter(sc,d)
 }
 function avenues(){
  const p=profile,venues=p?sc.localVenues||[]:sc.venues||[];
  const stamp=p?p.key+'|'+blds().map(b=>b.id+'-'+!!b.site).join(','):'';
  if(district&&district.key===sc.venues&&district.stamp===stamp)return;
  if(district)remove(district.group);
  const group=new T.Group();scene.add(group);
  district={group,stamp,key:sc.venues,traffic:[],vendors:[],freight:[]};
  const models=new Map();dirty=true;
  if(p||streets[S.visiting]){
   const walls=p?sc.localWalls||[]:S.town.ramparts||[];
   const fronts=venues.slice();
   if(p)for(const b of blds()){
    if(b.site||!['market','nightmkt','exchange','wharf','teahouse','fishery','port','warehouse','yard'].includes(b.k))continue;
    const xy=door(b);if(!xy||!sc.pathTo(...xy))continue;
    fronts.push({target:b,domestic:true,room:3,name:B[b.k].n,g:Object.keys(b.st||{}).find(k=>b.st[k]>0)||p.products[0],px:xy[0]*32+16,py:xy[1]*32+28})
   }
   district.freight=routes(fronts,p);
   visit.replaceChildren(new Option('Walk to…',''));
   if(venues.some(d=>d.room<0))visit.add(new Option(S.visiting==='kaifeng'?'The emperor\'s court':'The royal court','court'));
   const dest=(name,x,y)=>{
    if(!Array.from(visit.options).some(o=>o.text===name))visit.add(new Option(name,x+','+y))
   };
   if(p){
    const shop=fronts.find(d=>d.room===3),house=venues.find(d=>d.room!==3);
    if(shop)dest('Market',Math.floor(shop.px/32),Math.floor(shop.py/32));
    if(house)dest('Homes',Math.floor(house.px/32),Math.floor(house.py/32));
    for(const b of blds().filter(b=>['yamen','port','temple','garrison'].includes(b.k))){
     const step=door(b);if(step&&sc.pathTo(...step))dest(B[b.k].n,...step)
    }
   }else{
   dest('Palace square',...S.town.heart);
   dest('Canal market',53,14);
   const home=S.town.wards?.find(b=>b.outer&&b.n<6&&b.y>=26&&b.x>=49);
   if(home)dest('Courtyard lane',home.door,home.y);
   }
   for(const part of walls)if(part.gate&&(p||part.outer))dest(part.name,...part.to);
   visit.hidden=visit.options.length<=1;
   for(const part of walls){
    const {x,z,w,h,palace,vertical,gate,tower,end,name}=part;
    const obj=new T.Group();group.add(obj);obj.position.set(x,0,z);
    begin(Math.floor(x*137+z*71));
    if(part.arch)postern(S.visiting,part.inner,name==='Water gate');
    else if(gate)gatehouse(p?.region||S.visiting,vertical?h:w,palace);
    else curtain(p?.region||S.visiting,vertical?h:w,palace||part.inner&&S.visiting==='kaifeng',tower,end);
    const mesh=finish(obj);if(vertical)mesh.rotation.y=Math.PI/2;
    mesh.geometry.computeBoundingBox();
    if(part.outer&&!part.arch&&!gate)mesh.scale.y=1.18;
    const top=mesh.geometry.boundingBox.max.y;
    // Keep the gate below the sightline from the Imperial Way to the court.
    if(gate&&palace)mesh.scale.y=Math.min(1,4.34/top);
    obj.userData.lot={w,h,height:top*mesh.scale.y};
    obj.userData.hit={label:name,action:()=>{
     // Walk to the nearest reachable arch, including the staffed gates.
     const exits=walls.filter(p=>p.to&&!!part.outer===!!p.outer).map(p=>p.to);
     for(const d of venues)if(!part.outer&&/Northern Gate|Palisade guardhouse/.test(d.name))
      exits.push([Math.floor(d.px/32),Math.floor(d.py/32)]);
     exits.sort(([a,b],[c,d])=>Math.hypot(a-x,b-z)-Math.hypot(c-x,d-z));
     for(const [a,b] of exits){
      const path=sc.pathTo(a,b);if(!path)continue;
      sc.hpath=path;sc.onArrive=null;focus=true;return
     }
     ui.toast('Approach the gate from the street')
    }}
   }
   // The old market plan also reserves individual bins along the aisles.
   // Give those otherwise invisible obstacles stock and a shopkeeper.
   const wares={kaifeng_silk:'silk',kaifeng_porcelain:'porcelain',kaifeng_tea:'tea',kaifeng_coins:'paper',
    jin_iron:'iron',jin_firewood:'logs',jin_furs:'hide',jin_grain:'rice'};
   for(const p of S.town.capd||[]){
    const g=wares[p.k.slice(1)];if(!g||p.nb||p.w!==1)continue;
    if(p)continue;
    const shop=(sc.venues||[]).filter(d=>d.room>=0&&!d.domestic)
     .sort((a,b)=>Math.hypot(a.px/32-p.x,a.py/32-p.y)-(a.g===g?3:0)-
      Math.hypot(b.px/32-p.x,b.py/32-p.y)+(b.g===g?3:0))[0];
    if(!shop)continue;
    const obj=new T.Group();group.add(obj);obj.position.set(p.x+.5,0,p.y+.5);
    obj.userData.hit={label:(GN[g]||g)+' · '+shop.name,action:()=>VEN.enter(sc,shop)};
    obj.userData.lot={w:1,h:1,height:.74};
    begin(p.y*W+p.x);box(0,.035,0,.836,.33,.66,wood);
    for(const side of [-1,1]){
     box(0,.35,side*.309,.87,.104,.067,0xb5804d);
     goods(g,side*.19,.392,0,.76)
    }
    finish(obj)
   }
   // Local foot traffic uses the same walkable rows and doorways as the hero.
   const lanes=new Set();
   for(const [i,d] of fronts.entries()){
    if(p&&(!p.wealth||district.traffic.length>=(p.rank+1)*p.wealth*3))continue;
    const x=Math.floor(d.px/32),y=Math.floor(d.py/32);
    if(d.room<0||!at(x,y)?.capw&&!d.domestic)continue;
    const free=a=>(at(a,y)?.capw||at(a,y)?.road)&&sc.walkable(a,y,x,y);
    let l=x,r=x;while(l>x-5&&free(l-1))l--;while(r<x+5&&free(r+1))r++;
    const key=y+'-'+Math.floor(x/6);
    if(r-l<2||lanes.has(key))continue;
    lanes.add(key);
    for(let j=0;j<(r-l>=5?2:1);j++)
     district.traffic.push({d,l,r,y,i:i*2+j,carry:j?d.g:null})
   }
  }
  for(const d of venues){
   const plan=streets[S.visiting]?.find(a=>a[5]===d.name);
   const lot=d.lot||S.town.wards?.find(l=>l.name===d.name);
   const w=plan?.[3]??lot?.w??Math.max(1.2,(d.r-d.l)/32*.84),h=plan?.[4]??lot?.h??1.65;
   const x=plan?plan[1]+w/2:lot?lot.x+w/2:(d.l+d.r)/64;
   const z=(plan?plan[2]+1:lot?.y??d.b/32)-h/2;
   const obj=new T.Group();group.add(obj);obj.position.set(x,0,z);
   obj.userData.hit={label:d.name,action:()=>enterLocal(d)};
   begin(Math.floor(x*337+z*31));
   const signature=(lot?.outer||lot&&w===3&&h===3&&lot.n<5&&lot.n!==1)?[w,h,lot.n,lot.g].join('/'):null;
   let mesh;
   if(signature&&models.has(signature)){
    mesh=models.get(signature).clone();mesh.material=mesh.material.clone();obj.add(mesh)
   }else{
    if(lot?.stand){
     box(0,.032,0,w*.87,.368,h*.79,wood);
     if(p.wealth)goods(d.g,0,.426,0,.969)
    }else if(lot?.regional){
     streetBuilding(p.region,lot.regional==='lo_court'?{...d,room:-1}:d,lot.regional,w,h,-1)
    }else if(signature)wardHouse(p?.region||S.visiting,lot,p?.wealth);
    else streetBuilding(S.visiting,d,plan?.[0]||'',w,h,lot?.n??-1);
    mesh=finish(obj);
    if(signature)models.set(signature,mesh)
   }
   if(lot?.outer&&lot.n>=6&&p?.wealth!==0)district.vendors.push({d,x:(x-.15)*32,y:(lot.y-.76)*32+7});
   const rise=p ? .89+p.rank*.057:d.room<0?1.205:plan?1.17:1.13;
   mesh.scale.y=rise;
   mesh.geometry.computeBoundingBox();
   const bb=mesh.geometry.boundingBox;
   // Reserve a footway inside each frontage, counting the projecting eaves.
   const gap=d.room<0?.24:lot?.stand?.14:Math.min(.58,.19*Math.min(w,h));
   const fit=Math.min(1,(w-gap)/(bb.max.x-bb.min.x),(h-gap)/(bb.max.z-bb.min.z));
   mesh.scale.set(fit,rise*(.68+.32*fit),fit);
   mesh.position.z=(1-fit)*h*.22;
   obj.userData.lot={w,h,height:bb.max.y*mesh.scale.y}
  }
 }
 function refresh(){
  profile=locality();
  avenues();
  const seen=new Set();
  for(const b of blds()){
   seen.add(b.id);
   const inside=sc.inside?.id===b.id,signature=[inside?'open':'',profile?.key,b.k,B[b.k].kind==='farm'?cropStage(b,S.m):0,b.x,b.y,b.w,b.h,b.l,b.site?Math.floor(b.site.prog*4):'done',!inside&&['yard','market','nightmkt'].includes(b.k)?JSON.stringify([b.st,b.inv]):''].join('/');
   const old=buildings.get(b.id);if(old?.signature===signature)continue;
   if(old)remove(old.group);
   const group=building(scene,b,inside,profile);
   if(!inside&&!b.site&&!['farm','road'].includes(B[b.k].kind)&&!['yard','well','bridge','canal'].includes(b.k)){
    const mesh=group.children[0];
    mesh.geometry.computeBoundingBox();
    const bb=mesh.geometry.boundingBox;
    const fit=Math.min(.92,b.w*.89/(bb.max.x-bb.min.x),b.h*.89/(bb.max.z-bb.min.z));
    mesh.scale.set(fit,(profile ? .934+.051*profile.rank:1.16)*(.7+.3*fit),fit);
    mesh.position.z=(1-fit)*b.h*.19
   }
   if(profile&&!profile.wealth)group.children[0].material.color.setHex(0xb2a692);
   group.userData.hit={b};buildings.set(b.id,{group,signature});dirty=true
  }
  for(const [id,v] of buildings)if(!seen.has(id)){remove(v.group);buildings.delete(id);dirty=true}
  let terrainChanged=false;
  for(let z=0;z<H;z+=8)for(let x=0;x<W;x+=8){
   const id=z*W+x,old=blocks.get(id);let sig=profile?.key||'';
   for(let y=z;y<Math.min(z+8,H);y++)for(let i=x;i<Math.min(x+8,W);i++){
    const c=at(i,y);sig+=c.t+(c.road?'r':c.bi>=0?'b':'-')+(c.rare?c.rare.g+c.rare.n:c.ore|| (c.stump?'s':''))
   }
   if(old?.sig===sig)continue;
   if(old)remove(old.group);
   const land=block(scene,x,z,profile);land.traverse(o=>{if(o.isMesh)o.renderOrder=1});
   blocks.set(id,{sig,group:land});dirty=true;terrainChanged=true
  }
  if(terrainChanged)updateWater()
 }

 function vehicle(key,pos,kind,label,action,scale=1){
  if(!pos||pos.visible===false||!Number.isFinite(pos.x+pos.y))return;
  let a=actors.get(key);
  const x=pos.x/32,z=(pos.y-5)/32;
  if(!a){
   const g=new T.Group();scene.add(g);
   a={g,x,z,phase:0,vehicle:true};
   if(kind==='freight')Object.assign(a,equip(g,key));
   else if(kind==='boat')boat(g);else if(kind==='horse')a.rig=horse(g,1);else if(kind==='cart')Object.assign(a,equip(g,{seed:1}));else a.beast=animal(g,kind);
   actors.set(key,a)
  }
  a.seen=frame;a.g.userData.hit={label,action};
  if((kind==='boat'||kind==='freight'&&key.water)&&Math.hypot(x-cx,z-cz)<cam.right+cam.top+2)
   scene.userData.wake(x,z,x-a.x,z-a.z);
  const dist=Math.hypot(z-a.z,x-a.x);
  const seconds=sc.time.now*.001,step=clamp(seconds-(a.t??seconds),0,.1);a.t=seconds;
  // Animals turn at a living pace and ease in and out of their stride.
  const roams=a.beast||kind==='hen';
  if(dist>0){
   const heading=Math.atan2(a.z-z,x-a.x);
   if(!roams||a.heading===undefined)a.g.rotation.y=heading;
   a.heading=heading;
   if(!a.axle&&(a.rig||a.beast))a.phase+=travelPhase(a.rig||a.beast,dist/scale)
  }
  if(roams){
   const ease=1-Math.exp(-step*9),turn=(a.heading??0)-a.g.rotation.y;
   a.g.rotation.y+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn))*ease,-7*step,7*step);
   a.pace=(a.pace||0)+((dist>0?1:0)-(a.pace||0))*ease
  }
  if(a.axle)drawCart(a,dist,scale,seconds);
  else if(a.rig)gait(a.rig,a.phase,dist>0?1:0,seconds);
  if(a.beast)stride(a.beast,seconds+a.x*.027,a.phase,a.pace);
  if(kind==='cart')a.g.rotation.y=pos.yaw;
  if(kind==='freight'){
   const t=sc.time.now*.001;
   a.g.rotation.y=pos.yaw;
   if(a.oar){
    const stroke=Math.sin(t*2.7),recovery=Math.max(0,-Math.cos(t*2.7));
    a.oar.rotation.z=.51*stroke;a.oar.rotation.x=-.42*recovery;
    a.rower.body.rotation.z=-.18*stroke;
    a.rower.arms[1].rotation.z=.96+.34*stroke;
    a.rower.arms[0].rotation.z=1.12+.22*stroke;
    a.g.rotation.x=.033*Math.sin(t*2.4);
    a.g.rotation.z=.017*Math.sin(t*1.93)
   }
  }
  a.g.scale.setScalar(scale);a.g.position.set(x,kind==='freight'&&key.water?-.165+.019*Math.sin(sc.time.now*.0025):kind==='boat'?-.16:.009,z);a.x=x;a.z=z;
  // A lunge moves the body only, so springing back does not turn the animal round.
  if(pos.ox||pos.oy){a.g.position.x+=pos.ox/32;a.g.position.z+=pos.oy/32}
 }
 // Shared geometry, attached to the moving hand in local coordinates.
 const tools=new Map();
 function equipResident(model,kind){
  if(model.toolKind===kind)return;
  model.tool?.removeFromParent();model.tool=null;model.toolKind=kind;
  if(!kind)return;
  if(!tools.has(kind)){
   const tool=new T.Group();
   if(kind==='Sorting'){
    box(.06,-.34,.21,.29,.18,.34,0xad6031);
    for(const z of [.1,.32])box(.06,-.344,z,.30,.19,.023,0xf6cb79)
   }else{
    tube([.068,-.263,.055],[.068,-.263-.54,.055],.022,0x7d4726);
    if(kind==='Sweeping'){
     for(let j=-3;j<=3;j++)tube([.068,-.71,.055],[.068,-.94,.055+j*.043],.026,0xd5a343)
    }else box(.066,-.83,.055,kind==='hoe'?.24:.15,.085,.16,0x575651)
   }
   finish(tool);tools.set(kind,tool)
  }
  model.tool=tools.get(kind).clone();model.arms[0].add(model.tool)
 }
 function cast(time){
  const hero=sc.hp;
  function show(key,pos,id,label,action,scale=1,working=false,gatherGood=null){
   if(!pos||pos.visible===false||!Number.isFinite(pos.x+pos.y))return;
   const x=pos.x/32,z=(pos.y-7)/32;
   if(Math.abs(x-cx)>cam.right+cam.top+3||Math.abs(z-cz)>cam.right+cam.top*2+3)return;
   let a=actors.get(key);
   if(!a||a.id!==id){
    if(a){carry(a,[]);a.g.removeFromParent()}
    if(!templates.has(id))templates.set(id,actorTemplate(id));
    const g=templates.get(id).clone();scene.add(g);
    const shade=new T.Mesh(shadeGeo,shadeMat);shade.rotation.x=-Math.PI/2;shade.position.y=.022;g.add(shade);
    const limb=n=>g.getObjectByName(n);
    a={g,id,x,z,arms:[limb('arm0'),limb('arm1')],legs:[limb('leg0'),limb('leg1')],body:limb('body'),phase:0};
    if(key===sc)throughWalls(g,id);else people.join(a);
    g.rotation.y=-Math.PI/2;actors.set(key,a)
   }
   a.seen=frame;a.g.userData.hit={label,action};
   const dx=x-a.x,dz=z-a.z,dist=Math.hypot(dx,dz);
   if(dist>.001){a.g.rotation.y=Math.atan2(-dz,dx);a.phase+=dist*10}
   const walk=dist>.001?Math.sin(a.phase):0;
   a.body.position.y=.28+Math.abs(walk)*.035;
   for(let i=0;i<2;i++){
    a.legs[i].rotation.z=walk*(i?-.46:.46);
    a.arms[i].rotation.z=working?.95+.47*Math.sin(time*.01):walk*(i?.39:-.39)
   }
   if(id===5||id===0){
    const good=typeof key.carry==='string'?key.carry:key.carry&&gatherGood;
    carry(a,good?[good]:[],true);
    if(good){a.arms.forEach(arm=>arm.rotation.z=1.19);a.g.userData.hit.label+=' · '+(GN[good]||good)}
   }
   a.x=x;a.z=z;a.g.scale.setScalar(scale);
   a.g.position.set(x,.065,z)
  }
  show(sc,hero,S.path==='wu'?13:S.path==='wen'?6:12,'Your character',()=>{ui.tab='hero';ui.refresh();window.autoPanel(false)});
  const folk=sc.life?.folk||[];
  for(const f of folk)if(!f.gone&&f.person){
   const p=f.person,id=role(p),duty=f.duty,site=duty?.site;
   const task=site?(duty.here?(duty.chore?duty.chore+' at ':B[site.k].kind==='farm'?'Tending ':'Crafting at '):'Walking to ')+B[site.k].n:'';
   show(f,f.img,id===7&&S.visiting==='dongjing'?21:id===7&&S.visiting==='yanjing'?20:id,[p.name,p.job,task].filter(Boolean).join(' · '),()=>{sc.onArrive=null;sc.talkTo(f)},p.age==='youth'?.73:1,duty?.here&&!f.talking);
   const model=actors.get(f);
   if(model) equipResident(model,duty?.here&&!f.talking?(duty.chore||(B[site.k].kind==='farm'?'hoe':'mallet')):null);
   if(model&&duty?.here&&!f.talking){
    const a=model.g.position;
    model.g.rotation.y=Math.atan2(a.z-site.y-site.h/2,site.x+site.w/2-a.x);
    const farm=B[site.k].kind==='farm',beat=Math.sin((12-f.wait)*(farm?4:7));
    model.body.rotation.z=-(farm?.27:.11)*(1+beat);
    const sorting=duty.chore==='Sorting';
    model.arms[0].rotation.z=sorting?1+.31*beat:.63+.41*beat;
    model.arms[1].rotation.z=sorting?1+.31*beat:.78+(farm?.39:-.34)*beat
   }else if(model)model.body.rotation.z=0
  }
  const job=(w,title,site)=>()=>{
   if(w.person){ui.talk(w.person,()=>{});return}
   const b=S.town.bl[site];
   if(b)ui.show({type:'building',id:b.id});
   else ui.modal('<h2>'+title+'</h2><p>'+(w.job||w.st==='work'?'On duty':'Available for work')+'</p><button data-close>Close</button>')
  };
  if(!S.visiting){
  builders.forEach((w,i)=>show(w,sc.bSpr?.[i],5,'Builder',job(w,'Builder',w.job),1,w.st==='work'));
  porters.forEach((w,i)=>show(w,sc.pv?.slots[i]?.c,5,'Porter',job(w,'Porter',w.job?.dst??w.job?.src)));
  for(const [id,w] of Object.entries(gatherers))show(w,sc.gSpr?.[id]?.c,0,'Gatherer',job(w,'Gatherer',id),1,w.st==='work',S.town.bl[id]?outOf(S.town.bl[id]):null);
  }
  if(S.visiting||profile){
   for(const man of sc.musterUnits?.children?.entries||[]){
    show(man,man,S.visiting==='kaifeng'?13:S.visiting==='dongjing'?19:18,'Palace guard',()=>ui.toast('On duty at the palace'));
    const a=actors.get(man);if(a)a.g.rotation.y=Math.PI/2
   }
   const sparse=sc.capKey?.endsWith(':true');
   for(const route of district.freight){
    if(sparse&&route.seed%3)continue;
    const {x,z,yaw}=travel(route,sc.time.now);
    if(Math.abs(x-cx)>cam.right+cam.top+3||Math.abs(z-cz)>cam.right+cam.top*2+3)continue;
    const {d,water}=route;
    vehicle(route,{x:x*32,y:z*32+5,yaw},'freight',
     (water?'Canal boat':'Horse cart')+' · '+(GN[d.g]||d.g)+' · '+d.name,
     ()=>enterLocal(d),water?.784:.786)
   }
   for(const vendor of district.vendors){
    const d=vendor.d;
    if(sparse&&d.px%3)continue;
    show(vendor,vendor,11,d.name,()=>enterLocal(d),.873,true)
   }
   for(const walker of district.traffic){
    const {d,l,r,y,i,carry}=walker;
    if(sc.capKey?.endsWith(':true')&&i%3)continue;
    const len=r-l,u=(sc.time.now*(.00061+i%5*.000092)+i*2.379)%(2*len+1);
    const x=l+.5+clamp(len+.25-Math.abs(u-len-.25),0,len);
    const role=carry?5:[11,9,6,3,4,2,9][Math.floor(i/2)%7];
    show(walker,{x:x*32,y:y*32+(i%2?30:16)},role,
     (carry?'Porter · ':'Resident · ')+d.name,()=>enterLocal(d),role===2?.74:1)
   }
   for(const im of sc.capImgs||[]){
    const key=im?.texture?.key;
    if(key?.startsWith('c_')){
     const north=S.visiting==='yanjing',jin=S.visiting==='dongjing';
     const role=/guard|soldier/.test(key)?north?18:jin?19:13:/monk/.test(key)?4:
      /girl|wife/.test(key)?9:/porter/.test(key)?5:/official|scribe/.test(key)?6:
      north?20:jin?21:/vendor/.test(key)?11:3;
     show(im,im,role,'Resident',()=>ui.toast('On the streets of '+S.visiting),/boy|girl/.test(key)?.69:1)
    }
   }
  }
  const hall=blds().find(b=>b.k==='yamen');
  for(const f of sc.life?.extra||[]){
   if(f.k==='guard')show(f,f.img,13,'Yamen guard',()=>{if(hall)ui.show({type:'building',id:hall.id})});
   if(f.k==='kid')show(f,f.img,2,'Child',()=>ui.toast('The children are playing by the road.'),.63)
  }
  for(const s of [...sc.follow,sc.sq?.img])if(s)show(s,s,13,'Escort',()=>{if(hall)ui.show({type:'building',id:hall.id})});
  for(const [s,label,id] of [[sc.tsp?.s,'Trader',11],[sc.gst?.s,'Guest',6],...[...(sc.dSpr?.values()||[])].map(o=>[o,'Disciple',4]),...(sc.qSpr||[]).slice(0,2).map(o=>[o,'Dispute',7])]){
   if(s)show(s,s,id,label,()=>s.emit('pointerdown'))
  }
  const stores=()=>{ui.tab='stores';ui.refresh();window.autoPanel(false)};
  for(const [id,camp] of sc.camps||[])for(const man of camp.men||[])show(man,man,13,'Army orders',()=>armyModal(id));
  for(const m of sc.caravan?.mem||[]){
   if(m.k==='horse')vehicle(m,m.img,'horse','Pack horse',stores,.85);
   else show(m,m.img,m.k==='horseboy'?5:11,'Visiting caravan',stores)
  }
  for(const h of sc.wild?.help||[])if(h.hp>0)show(h,h.img,13,'Hunting party',()=>{if(hall)ui.show({type:'building',id:hall.id})});
  // Sprites sit on whole pixels, which a slow animal crosses only every few frames. Draw from the true position.
  for(const b of S.beasts||[]){
   const s=sc.wild?.spr?.get(b.id),img=s?.img;if(!img||b.hp<=0)continue;
   const hunt=()=>sc.interactWorld({x:b.x,y:b.y-4},0,true);
   if(b.k==='bandit')show(b,img,8,'Bandit',hunt);
   else vehicle(b,{x:b.x,y:b.y,ox:s.ox,oy:s.oy,visible:img.visible},b.k,b.k,hunt,1.5)
  }
  for(const b of sc.life?.boats||[])vehicle(b,b.img,'boat','Canal boat',stores,.76);
  for(const c of [...(sc.train?.mem||[]),...(sc.supS?.values()||[])]){
   const pos=hitch(c,hero.x,hero.y,az,(x,z)=>{
    const cell=at(x,z);
    return cell&&(cell.road||cell.bridge||(!isW(cell)&&cell.bi<0&&!cell.capb))
   });
   if(pos)vehicle(c.c,pos,'cart','Horse cart',sc.train?.mem?.includes(c)?()=>bus.emit('cartClick'):stores,.74);
   else vehicle(c.h,c.h,'horse','Draft horse',stores,.82);
   const wagon=actors.get(c.c),good=c.i?.texture?.key?.slice(2);
   if(wagon){
    carry(wagon,good?[good,good]:cargo(S.cargo));
    wagon.goods?.position.set(-.96,.072,0)
   }
  }
  for(const f of sc.life?.extra||[])if(['hen','dog','beast'].includes(f.k)){
   const label=f.sp||f.k;vehicle(f,f.dead?f.img:{x:f.x,y:f.y,visible:f.img.visible},label,label,()=>ui.toast(label),f.k==='hen'?.66:f.sp==='ox'?1.16:1)
  }
  const watch=sc.life?.watch;
  if(watch)show(watch,watch.img,13,'Night watch',()=>{if(hall)ui.show({type:'building',id:hall.id})});
  const manor=blds().find(b=>b.k==='manor');
  if(manor)for(const p of FAM.members()){
   const img=sc.famS?.[p.id]?.img;
   if(img?.alpha>0)show(img,img,p.by!=null?2:9,p.name||'Household',()=>ui.show({type:'building',id:manor.id}),img.scaleX||1)
  }
  for(const [key,a] of actors)if(a.seen!==frame){if(a.vehicle)remove(a.g);else {carry(a,[]);scene.remove(a.g)}actors.delete(key)}
 }
 function pick(e){
  const rect=canvas.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},cam);
  if(!ray.ray.intersectPlane(plane,px))return {};
  const x=Math.floor(px.x),y=Math.floor(px.z);
  if(!ui.tool){
   const targets=[];
   for(const o of district.group.children)if(o.visible)targets.push(o);
   for(const {g} of actors.values())if(g.visible)targets.push(g);
   for(const {group} of buildings.values())if(group.visible)targets.push(group);
   const hits=ray.intersectObjects(targets,true);
   for(const hit of hits){
    let o=hit.object;if(!o.visible||o.geometry===shadeGeo)continue;
    while(o&&o.visible&&!o.userData.hit)o=o.parent;
    if(o&&!o.visible)continue;
    if(o){
     const b=o.userData.hit.b;
     if(!b&&o.userData.cut){
      const lot=o.userData.lot;
      if(!lot||Math.abs(px.x-o.position.x)>lot.w/2||Math.abs(px.z-o.position.z)>lot.h/2)continue
     }
     if(b&&o.userData.cut&&at(x,y)?.bi!==b.id)continue;
     return {x,y,...o.userData.hit}
    }
   }
  }
  return {x,y}
 }
 // A see-through model of the chosen building follows the pointer, tinted red where it cannot stand.
 const ghostPaint=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false});
 function preview(tool){
  if(tool===ghostTool)return;
  if(ghost){remove(ghost);ghost=null}
  ghostTool=tool;
  if(!tool||['road','canal','bridge','bull','mpath'].includes(tool))return;
  const [w,h]=B[tool].sz||[1,1];
  ghost=building(scene,{k:tool,id:1,x:0,y:0,w,h,l:1,st:{},inv:{}},false,profile,false);
  ghost.userData.noMirror=true;
  ghost.traverse(o=>{if(o.isMesh){o.material=ghostPaint;o.castShadow=false;o.renderOrder=19}})
 }
 function hover(e){
  const {b,x,y,label}=pick(e),tool=ui.tool;
  const cell=at(x,y),ore=cell?.rare?.g||cell?.ore;
  const title=tool?why(tool,x,y)||B[tool].n:b?describe(b):label||(ore?GN[ore]+(cell.rare?' · '+cell.rare.n+' remaining':''):'');
  hint.textContent=title||'';hint.style.display=title?'block':'none';
  canvas.style.cursor=title?'pointer':'grab';
  cursor.visible=!!tool&&!!at(x,y);preview(cursor.visible?tool:null);
  if(cursor.visible){
   const [w,d]=B[tool].sz||[1,1];if(ghost){ghost.position.set(x+w/2,.03,y+d/2);ghostPaint.color.setHex(why(tool,x,y)?0xff8a70:0xffffff)}
   cursor.scale.set(w,1,d);cursor.position.set(x+w/2,.1,y+d/2);cursor.material.color.set(why(tool,x,y)?0xdb4630:0x49ed7a)
  }
 }
 function paint(x,y){
  if(!at(x,y)||!ui.tool)return;
  const err=place(ui.tool,x,y);if(err)ui.toast(err);else{lastCheck=-1;ui.refresh()}
 }
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
  if(!active||ui.modalOpen)return;
  canvas.setPointerCapture(e.pointerId);drag={orbit:e.shiftKey||e.button===2,x:e.clientX,y:e.clientY,cx,cz,az,tilt:elevation(),button:e.button};
  if(ui.tool&&e.button===0&&!drag.orbit){const {x,y}=pick(e);drag.tile=[x,y];paint(x,y)}
 };
 canvas.onpointermove=e=>{
  if(!active||ui.modalOpen)return;
  if(!drag){hover(e);return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)<5&&!drag.moved)return;
  drag.moved=true;hint.style.display='none';
  if(drag.tile&&ui.tool){
   if(['road','canal','bridge','bull','mpath'].includes(ui.tool)){
    const t=pick(e);let [x,y]=drag.tile;
    if(at(t.x,t.y))while(x!==t.x||y!==t.y){if(x!==t.x)x+=Math.sign(t.x-x);else y+=Math.sign(t.y-y);paint(x,y)}
    drag.tile=[x,y]
   }
   hover(e);return
  }
  if(drag.orbit||e.shiftKey){az=drag.az-dx*.008;tilt=clamp(drag.tilt+dy*.005,.27,1.485);return}
  focus=false;
  const u=dx*cam.right*2/lastW,v=dy*cam.top*2/lastH/Math.sin(elevation());
  cx=clamp(drag.cx-u*Math.cos(az)-v*Math.sin(az),0,W);cz=clamp(drag.cz+u*Math.sin(az)-v*Math.cos(az),0,H)
 };
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerleave=()=>{hint.style.display='none';cursor.visible=false;preview(null)};
 canvas.onpointercancel=()=>{drag=null};
 canvas.onpointerup=e=>{
  const d=drag;drag=null;if(!d||d.moved||ui.modalOpen||!active)return;
  if(ui.tool){if(e.button===2)ui.setTool(null);cursor.visible=false;return}
  const {b,x,y,action}=pick(e);hint.style.display='none';focus=true;
  if(action)return action();
  selected=b&&!b.site&&B[b.k].kind!=='farm'&&!['yard','well','road','canal','bridge','clay','lotus','mulberry'].includes(b.k)?b:null;
  if(b&&sc.inside===b&&at(x,y)?.bi===b.id){
   sc.interactWorld({x:x*32+16,y:y*32+16},e.button);
  }else if(b){
   sc.interactWorld({x:(b.x+b.w/2)*32,y:(b.y+b.h/2)*32},e.button,true);
   if(!b.site&&sc.inside!==b&&!sc.hpath?.length){
    const dest=door(b);if(dest){const p=sc.pathTo(...dest);if(p)sc.hpath=p}
   }
  }else if(at(x,y))sc.interactWorld({x:x*32+16,y:y*32+16},e.button)
 };
 canvas.onwheel=e=>{e.preventDefault();if(!ui.modalOpen)ui.setZoom(ui.zoom*(e.deltaY<0?1.25:.8))};
 const elevation=()=>tilt??clamp((profile?1.14-.016*profile.rank:streets[S.visiting]?1.076:1.158)-.112*level,.81,1.16);
 // Sweep a corridor up towards the camera, including the cart and horse.
 // Slab intersections avoid marching dozens of rays through every roof.
 function sightline(){
  const sn=Math.sin(az),cs=Math.cos(az),pitch=elevation(),sp=Math.sin(pitch),cp=Math.cos(pitch);
  const rx=Math.abs(sn)<1e-6?1e6:1/sn,rz=Math.abs(cs)<1e-6?1e6:1/cs;
  const focusPoints=[[sc.hp.x/32,(sc.hp.y-7)/32,sc.inside?1.28:.68]];
  if(!focus)focusPoints.push([cx,cz,1.12]);
  if(!sc.inside)for(const m of sc.train?.mem||[]){
   const a=actors.get(m.c);if(!a)continue;
   const p=a.g.position;
   focusPoints.push([p.x,p.z,.96])
  }
  const blocksView=(x,z,w,h,high)=>{
   const far=high*cp/sp;
   for(const [u,v,r] of focusPoints){
    const a=(x-u)*rx,b=(z-v)*rz,ex=(w/2+r)*Math.abs(rx),ez=(h/2+r)*Math.abs(rz);
    const start=Math.max(a-ex,b-ez,.08),end=Math.min(a+ex,b+ez,far);
    if(start<end&&(x-u)*sn+(z-v)*cs>-.12)return true
   }
   return false
  };
  const visible=(x,z,rise,radius)=>{
   const dx=x-cx,dz=z-cz;
   return Math.abs(dx*cs-dz*sn)<cam.right+radius&&Math.abs((dx*sn+dz*cs)*sp-(rise*.5-.6)*cp)<cam.top+radius+rise*.5*cp
  };
  for(const obj of district.group.children){
   const lot=obj.userData.lot,{x,z}=obj.position;
   obj.visible=visible(x,z,lot.height,Math.hypot(lot.w,lot.h)*.6+1);
   if(!obj.visible)continue;
   const cut=lot.height>1&&blocksView(x,z,lot.w,lot.h,lot.height);
   if(!!obj.userData.cut===cut)continue;
   const mat=obj.children[0].material;
   mat.transparent=cut;mat.opacity=cut?.105:1;mat.depthWrite=!cut;
   mat.needsUpdate=true;obj.userData.cut=cut
  }
  for(const {group} of buildings.values()){
   const b=group.userData.hit.b,{x,z}=group.position;
   const height=group.userData.height??=new T.Box3().setFromObject(group).max.y;
   group.visible=visible(x,z,height,Math.hypot(b.w,b.h)*.6+1);
   if(!group.visible)continue;
   const cut=sc.inside?.id!==b.id&&!b.site&&height>1&&B[b.k].kind!=='farm'&&blocksView(x,z,b.w,b.h,height);
   if(!!group.userData.cut!==cut){
    group.userData.cut=cut;
    if(cut&&group.children.length===1){
     const open=building(scene,b,true,profile,false);group.add(open.children[0]);open.removeFromParent()
    }
    group.children[0].visible=!cut;
    if(group.children[1])group.children[1].visible=cut;
    dirty=true
   }
  }
  for(const {g} of actors.values())g.visible=visible(g.position.x,g.position.z,2,1.65);
  people.update(actors.values())
 }
 function render(time,dt){
  if(!active||!sc.hp)return;
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
  if(w!==lastW||h!==lastH||lowGfx!==GFX.fast()){
   lastW=w;lastH=h;lowGfx=GFX.fast();sun.castShadow=!lowGfx;dirty=true;
   renderer.setPixelRatio(GFX.ratio(w));renderer.setSize(w,h)
  }
  if(ui.modalOpen)turnKeys.clear();
  az+=(Number(turnKeys.has('BracketRight'))-Number(turnKeys.has('BracketLeft')))*Math.min(dt,100)*.002;
  const angle=Math.round((az*180/Math.PI%360+360)%360);
  if(+orbit.value!==angle&&!(angle===0&&+orbit.value===360))orbit.value=angle;
  if(heading.value!==angle+'°')heading.value=angle+'°';
  sc.viewYaw=az;
  if(selected&&S.town.bl[selected.id]!==selected)selected=null;
  inspectRoom.hidden=!!ui.tool||!(sc.inside||selected);
  frame++;level+=(target-level)*(1-Math.exp(-dt*.012));
  if(!focus&&Object.values(sc.keys||{}).some(k=>k?.isDown))focus=true;
  if(focus){
   cx=sc.hp.x/32;cz=(sc.hp.y-7)/32;
   if(sc.inside){
    cx=sc.inside.x+sc.inside.w/2;cz=sc.inside.y+sc.inside.h/2
   }else if(profile){
    const shift=clamp(1.91-level,0,1)*1.55;
    cx-=shift*Math.sin(az);cz-=shift*Math.cos(az)
   }else if(streets[S.visiting]){
    const offset=clamp(2.12-level,0,1)*clamp((22-cz)*.2,0,1)*4.28;
    cx-=offset*Math.sin(az);cz-=offset*Math.cos(az)
   }
  }
  const delta=elevation(),height=sc.inside&&focus?Math.max(sc.inside.h*.81,sc.inside.w*.68*h/w)*clamp(1.6/level,.65,2.4):(7.7+(profile ? .46*profile.rank:3.93)*clamp(2-level,0,1))/level;
  cam.top=height;cam.bottom=-height;cam.right=height*w/h;cam.left=-cam.right;
  cam.position.set(cx+55*Math.sin(az)*Math.cos(delta),.6+55*Math.sin(delta),cz+55*Math.cos(az)*Math.cos(delta));cam.lookAt(cx,.6,cz);cam.updateProjectionMatrix();
  if(lastCheck<0||time-lastCheck>280||stamp!==sc.inside?.id||district?.key!==sc.venues){refresh();lastCheck=time;stamp=sc.inside?.id}
  scene.userData.pixelHeight=canvas.height;
  const hour=Math.round((S.dayT??72)/DAY_S*48);
  if(dirty||sun.userData.hour!==hour||Math.hypot(cx-sun.target.position.x,cz-sun.target.position.z)>7){
   sun.userData.hour=hour;
   const a=Math.min(1,hour/29)*Math.PI;
   sun.position.set(cx-22*Math.cos(a),15+17*Math.sin(a),cz+13);sun.target.position.set(cx,0,cz);renderer.shadowMap.needsUpdate=true;dirty=false
  }
  if(!ui.tool){cursor.visible=false;preview(null)}
  doorSign();
  if(sc.inside){
   const activeRoom=buildings.get(sc.inside.id)?.group;
   activeRoom?.userData.roomTick?.(time,az,ui.modalOpen?0:Math.min(2,ui.speed));
   renderer.shadowMap.needsUpdate=true
  }
  precipitation(time,sc.inside?'clear':weather(),cx,cz,cam.right+5);scene.userData.beginWater();cast(time);sightline();illuminate(time,cam);if(!lowGfx&&!sc.inside)scene.userData.reflect?.(renderer,cam,time);present(renderer,scene,cam,true)
 }
 return {
  renderer,
  start(sceneRef,zoom){
   lastW=0;district&&remove(district.group);district=null;dirty=true;
   sc=sceneRef;profile=locality();selected=null;if(town!==S.town){tilt=null;clear();town=S.town;az=streets[S.visiting]?.058:.19}
   if(streets[S.visiting]&&!sc.venues)syncCapital(sc);
   active=true;focus=true;drag=null;target=zoom;level=.52;lastCheck=-1;
   visit.hidden=!streets[S.visiting];canvas.style.display='block';guide.style.display='flex';canvas.getAnimations().forEach(a=>a.cancel());
   canvas.animate([{opacity:0,transform:'scale(.66)'},{opacity:1,transform:'scale(1)'}],{duration:430,easing:'ease-out'});
   sc.cameras.main.visible=false;render(performance.now(),16);lastCheck=-1
  },
  hide(realm){
   active=false;turnKeys.clear();drag=null;sign.style.display=hint.style.display=guide.style.display='none';
   if(sc?.cameras?.main){sc.viewYaw=0;sc.cameras.main.visible=true}
   if(realm){
    const a=canvas.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.53)'}],{duration:380,easing:'ease-in-out'});
    a.onfinish=()=>{if(!active)canvas.style.display='none'}
   }else canvas.style.display='none'
  },
  zoom(z){target=z},render,actor:key=>actors.get(key)
 }
}

